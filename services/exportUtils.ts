
import { jsPDF, TextOptionsLight } from 'jspdf';
import html2canvas from 'html2canvas';
import { CabinetState, HardwareItemDefinition, PlacedHardwareItem, Connection, Port, CabinetOrFloor, PdfImageViews, CableType, ExternalItems } from '../types';
import { getCableColorByType as getBaseCableColorForOverlay } from '../components/ConnectionOverlay';
import { ACTIVE_DEVICE_TYPES } from '../constants'; // Import ACTIVE_DEVICE_TYPES

export const exportToJson = (cabinetState: CabinetState): void => {
  const jsonData = JSON.stringify(cabinetState, null, 2);
  const blob = new Blob([jsonData], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'rack_design.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const exportToPng = async (elementId: string = 'pdf-export-area', backgroundColor: string = '#1e293b'): Promise<void> => {
  const element = document.getElementById(elementId);
  if (!element) {
    alert('Could not find cabinet element to export.');
    return;
  }
  try {
    const canvas = await html2canvas(element, { 
        useCORS: true, 
        backgroundColor: backgroundColor, 
        scale: 2 
    });
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'rack_design.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch (error) {
    console.error("Error exporting to PNG:", error);
    alert("Failed to export as PNG. Check console for details.");
  }
};

const getCableKeyDisplayLabel = (cableType: CableType, isUplink: boolean): string => {
  switch (cableType) {
    case 'RJ45': return isUplink ? 'RJ45 Uplink/Node' : 'RJ45 Client/LAN';
    case 'DAC': return 'SFP/DAC Uplink';
    case 'OpticalPatch': return 'Optical Patch (FTTP/Internal)';
    case 'RJ11Patch': return 'RJ11 Data Link';
    case 'GenericPower': return 'Generic Power Cable';
    case 'USB': return 'USB Connection';
    case 'Fiber': return 'Fiber (Legacy/Specific)';
    default: return cableType;
  }
};

const getImageDimensions = (imageDataUrl: string): Promise<{ width: number; height: number }> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
        img.onerror = (err) => {
            console.error("Error loading image for dimension calculation:", err);
            reject(err);
        };
        img.src = imageDataUrl;
    });
};

const PDF_COLORS = {
  primaryAccent: '#3B82F6', 
  headerBackground: '#EFF6FF', 
  textHeading: '#1F2937',    
  textSubheading: '#374151', 
  textBody: '#4B5563',       
  textCaption: '#9CA3AF',    
  borderLight: '#E5E7EB',    
  borderMedium: '#D1D5DB',   
  white: '#FFFFFF',
  black: '#000000',
};

// Helper to find primary router/firewall
const findPrimaryRouter = (
  state: CabinetState,
  getDefById: (id: string) => HardwareItemDefinition | undefined
): PlacedHardwareItem | undefined => {
  const allRackItems = [...state.itemsCabinet1, ...(state.isCabinet2Enabled ? state.itemsCabinet2 : [])];
  let primaryRouter = allRackItems.find(item => {
    const def = getDefById(item.definitionId);
    return def?.type === 'gateway-router';
  });
  if (!primaryRouter) {
    primaryRouter = allRackItems.find(item => {
      const def = getDefById(item.definitionId);
      return def?.type === 'router';
    });
  }
  return primaryRouter;
};


export const exportToPdf = async (
    cabinetState: CabinetState, 
    getDefinitionById: (id: string) => HardwareItemDefinition | undefined,
    getPortById: (definition: HardwareItemDefinition, portId: string) => Port | undefined,
    imageViews: PdfImageViews,
    keyImageDataUrl: string 
): Promise<void> => {
  
  try {
    const pdf = new jsPDF({
        orientation: 'p', 
        unit: 'pt', 
        format: 'a4'
    });
    pdf.setFont('helvetica'); 

    const A4_WIDTH_PT = pdf.internal.pageSize.getWidth();
    const A4_HEIGHT_PT = pdf.internal.pageSize.getHeight();
    const PDF_MARGIN = 25; 
    const CONTENT_WIDTH = A4_WIDTH_PT - 2 * PDF_MARGIN;
    let yPos = PDF_MARGIN; 

    const HEADER_HEIGHT = 30;
    const FOOTER_HEIGHT = 20;
    const PAGE_CONTENT_START_Y = PDF_MARGIN + HEADER_HEIGHT;
    const PAGE_CONTENT_END_Y = A4_HEIGHT_PT - PDF_MARGIN - FOOTER_HEIGHT;
    
    yPos = PAGE_CONTENT_START_Y; 

    const RACK_DIAGRAMS_SECTION_TITLE_FONT_SIZE = 14;
    const RACK_DIAGRAMS_SECTION_TITLE_SPACING_AFTER = 12; 
    const FIRST_IMAGE_SUBTITLE_FONT_SIZE = 11;
    const FIRST_IMAGE_SUBTITLE_SPACING_AFTER = 10; 
    const SPACING_AFTER_FIRST_IMAGE_CONTENT_BLOCK = 15; 

    const RACK_DIAGRAMS_SECTION_TITLE_RESERVED_HEIGHT = RACK_DIAGRAMS_SECTION_TITLE_FONT_SIZE + RACK_DIAGRAMS_SECTION_TITLE_SPACING_AFTER;
    const FIRST_IMAGE_TITLE_RESERVED_HEIGHT = FIRST_IMAGE_SUBTITLE_FONT_SIZE + FIRST_IMAGE_SUBTITLE_SPACING_AFTER;
    const RACK_DIAGRAM_MAX_HEIGHT_PT = A4_HEIGHT_PT * 0.35; // Max height for a rack diagram image

    const addPageHeader = (doc: jsPDF, pageNumber: number) => {
        doc.setFillColor(PDF_COLORS.primaryAccent);
        doc.rect(0, 0, A4_WIDTH_PT, HEADER_HEIGHT, 'F');
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(PDF_COLORS.white);
        doc.text("Network Cabinet Design Report", PDF_MARGIN, HEADER_HEIGHT / 2 + 6, { baseline: 'middle' });
        doc.setFont('helvetica', 'normal');
    };
    
    const addPageFooter = (doc: jsPDF, pageNumber: number, totalPages: number) => {
        doc.setFontSize(8);
        doc.setTextColor(PDF_COLORS.textCaption);
        const dateStr = `Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`;
        doc.text(dateStr, PDF_MARGIN, A4_HEIGHT_PT - PDF_MARGIN + (FOOTER_HEIGHT / 2) - 5, { baseline: 'bottom'});
        doc.text(`Page ${pageNumber} of ${totalPages}`, A4_WIDTH_PT - PDF_MARGIN, A4_HEIGHT_PT - PDF_MARGIN + (FOOTER_HEIGHT / 2) - 5, { align: 'right', baseline: 'bottom' });
    };


    const checkAndAddPage = (projectedYIncrement: number = 12) => { 
        if (yPos + projectedYIncrement > PAGE_CONTENT_END_Y) {
            pdf.addPage();
            yPos = PAGE_CONTENT_START_Y;
        }
    };

    const addSectionTitle = (title: string) => {
        checkAndAddPage(RACK_DIAGRAMS_SECTION_TITLE_FONT_SIZE + RACK_DIAGRAMS_SECTION_TITLE_SPACING_AFTER + 5); 
        pdf.setFontSize(RACK_DIAGRAMS_SECTION_TITLE_FONT_SIZE);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(PDF_COLORS.textHeading);
        pdf.text(title, PDF_MARGIN, yPos);
        yPos += RACK_DIAGRAMS_SECTION_TITLE_FONT_SIZE;
        
        pdf.setDrawColor(PDF_COLORS.primaryAccent);
        pdf.setLineWidth(1.5);
        pdf.line(PDF_MARGIN, yPos + 3, A4_WIDTH_PT - PDF_MARGIN, yPos + 3);
        yPos += RACK_DIAGRAMS_SECTION_TITLE_SPACING_AFTER; 
        pdf.setFont('helvetica', 'normal'); 
    };
    
    const addSubTitle = (title: string, fontSize = FIRST_IMAGE_SUBTITLE_FONT_SIZE, spacingAfter = FIRST_IMAGE_SUBTITLE_SPACING_AFTER) => {
        checkAndAddPage(fontSize + spacingAfter); 
        pdf.setFontSize(fontSize);
        pdf.setFont('helvetica', 'bold'); 
        pdf.setTextColor(PDF_COLORS.textSubheading);
        pdf.text(title, PDF_MARGIN, yPos);
        yPos += fontSize + spacingAfter; 
        pdf.setFont('helvetica', 'normal');
    };

    const addParagraph = (text: string | string[], indent = 0, fontSize = 9, lineHeightFactor = 1.3, spacingAfter = 4) => { 
        const maxWidth = CONTENT_WIDTH - indent;
        const lines = Array.isArray(text) ? text : pdf.splitTextToSize(text, maxWidth);
        const paragraphHeight = (Array.isArray(lines) ? lines.length : 1) * (fontSize * lineHeightFactor);
        checkAndAddPage(paragraphHeight + spacingAfter); 
        
        pdf.setFontSize(fontSize);
        pdf.setTextColor(PDF_COLORS.textBody);
        pdf.text(lines, PDF_MARGIN + indent, yPos, { lineHeightFactor: lineHeightFactor });
        yPos += paragraphHeight + spacingAfter; 
    };
    
    const addImageWithOptionalKeyToPdf = async (
        imageDataUrl: string, 
        title: string, 
        isRackDiagram: boolean,
        capturedKeyImageDataUrl?: string 
    ) => {
        const img = new Image();
        img.src = imageDataUrl;
        return new Promise<void>((resolve, reject) => {
            img.onload = async () => { 
                let imageDisplayContentWidth;
                let imgDisplayHeight;
                
                if (isRackDiagram) {
                    imageDisplayContentWidth = CONTENT_WIDTH * 0.95; // Start with almost full width
                    imgDisplayHeight = (img.height * imageDisplayContentWidth) / img.width;

                    // If this makes it too tall, constrain by height and recalculate width
                    if (imgDisplayHeight > RACK_DIAGRAM_MAX_HEIGHT_PT) {
                        imgDisplayHeight = RACK_DIAGRAM_MAX_HEIGHT_PT;
                        imageDisplayContentWidth = (img.width * imgDisplayHeight) / img.height;
                    }
                } else { // This logic is for the custom BOM images
                     const MAX_BOM_IMG_WIDTH = 120;
                     const MAX_BOM_IMG_HEIGHT = 80; // Added max height for BOM images
                     imageDisplayContentWidth = Math.min(CONTENT_WIDTH * 0.35, MAX_BOM_IMG_WIDTH); 
                     imgDisplayHeight = (img.height * imageDisplayContentWidth) / img.width;
                     
                     if (imgDisplayHeight > MAX_BOM_IMG_HEIGHT) {
                         imageDisplayContentWidth = (img.width * MAX_BOM_IMG_HEIGHT) / img.height;
                         imgDisplayHeight = MAX_BOM_IMG_HEIGHT;
                     }
                }
                
                const imageBorderPadding = 2;
                
                const estimatedTotalImageBlockHeight = 
                    (isRackDiagram ? 0 : (FIRST_IMAGE_SUBTITLE_FONT_SIZE + FIRST_IMAGE_SUBTITLE_SPACING_AFTER)) + 
                    imgDisplayHeight + 
                    (isRackDiagram ? SPACING_AFTER_FIRST_IMAGE_CONTENT_BLOCK : 6) + 
                    (2 * imageBorderPadding); 

                checkAndAddPage(estimatedTotalImageBlockHeight); 

                const imageX = PDF_MARGIN + (CONTENT_WIDTH - imageDisplayContentWidth) / 2;
                const imageYStart = yPos;

                pdf.setDrawColor(PDF_COLORS.borderMedium);
                pdf.setLineWidth(0.5);
                pdf.rect(imageX - imageBorderPadding, imageYStart - imageBorderPadding, imageDisplayContentWidth + 2 * imageBorderPadding, imgDisplayHeight + 2 * imageBorderPadding, 'S');

                let format = 'PNG'; // Default for rack diagrams
                if (!isRackDiagram) {
                    const match = imageDataUrl.match(/^data:image\/(\w+);/);
                    if (match && match[1]) {
                        format = match[1].toUpperCase();
                    } else {
                        console.warn("Could not determine image format for custom image. Defaulting to PNG.", imageDataUrl.substring(0, 50));
                    }
                }
                pdf.addImage(imageDataUrl, format, imageX, imageYStart, imageDisplayContentWidth, imgDisplayHeight);

                if (isRackDiagram && capturedKeyImageDataUrl) {
                    const keyImg = new Image();
                    keyImg.src = capturedKeyImageDataUrl;
                    try {
                        await new Promise<void>((keyResolve, keyReject) => {
                            keyImg.onload = () => {
                                const keyMaxPdfWidth = 50; 
                                const keyPdfHeight = (keyImg.height * keyMaxPdfWidth) / keyImg.width;
                                const keyPdfX = imageX + imageDisplayContentWidth - keyMaxPdfWidth - 4 - imageBorderPadding; 
                                const keyPdfY = imageYStart + 4 + imageBorderPadding; 
                                pdf.addImage(capturedKeyImageDataUrl, 'PNG', keyPdfX, keyPdfY, keyMaxPdfWidth, keyPdfHeight);
                                keyResolve();
                            };
                            keyImg.onerror = () => {
                                console.warn("Error loading key image for PDF, skipping key.");
                                keyResolve(); 
                            };
                        });
                    } catch (keyError) { /* Proceed without key if error */ }
                }
                yPos = imageYStart + imgDisplayHeight + (isRackDiagram ? SPACING_AFTER_FIRST_IMAGE_CONTENT_BLOCK : 6) + imageBorderPadding; 
                resolve();
            };
            img.onerror = () => {
                 console.error("Error loading image for PDF: " + title);
                 resolve(); 
            }
        });
    };

    const getPlacedItemDetails = (instanceId: string, cabinetIdentifier: CabinetOrFloor): { item?: PlacedHardwareItem, definition?: HardwareItemDefinition, locationName: string } => {
        let itemsArray: PlacedHardwareItem[] = [];
        let locationName = "Unknown Location";

        if (cabinetIdentifier === 'cabinet1') {
            itemsArray = cabinetState.itemsCabinet1;
            locationName = cabinetState.cabinet1Name || "Cabinet 1";
        } else if (cabinetIdentifier === 'cabinet2') {
            itemsArray = cabinetState.itemsCabinet2;
            locationName = cabinetState.cabinet2Name || "Cabinet 2";
        } else if (cabinetIdentifier.startsWith('floor')) {
            const externals = cabinetIdentifier.endsWith('1') ? cabinetState.externalItems1 : cabinetState.externalItems2;
            itemsArray = externals.floorItems;
            locationName = "Floor";
        } else if (cabinetIdentifier.startsWith('wan-box')) {
            const externals = cabinetIdentifier.endsWith('1') ? cabinetState.externalItems1 : cabinetState.externalItems2;
            if(externals.wanAppliance) itemsArray = [externals.wanAppliance];
            locationName = "WAN Box";
        } else if (cabinetIdentifier.startsWith('vdsl-modem-box')) {
             const externals = cabinetIdentifier.endsWith('1') ? cabinetState.externalItems1 : cabinetState.externalItems2;
            if(externals.vdslModemAppliance) itemsArray = [externals.vdslModemAppliance];
            locationName = "Modem Box";
        }
        
        const item = itemsArray.find(i => i.instanceId === instanceId);
        const definition = item ? getDefinitionById(item.definitionId) : undefined;
        return { item, definition, locationName };
    };

    // --- PDF CONTENT START ---
    pdf.setFontSize(20); 
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(PDF_COLORS.primaryAccent);
    pdf.text('Network Cabinet Design Report', A4_WIDTH_PT / 2, yPos + 5, { align: 'center' }); 
    yPos += 20; 
    pdf.setFont('helvetica', 'normal');
    
    addSectionTitle("Cabinet Configuration");
    addParagraph(`Cabinet 1 Name: ${cabinetState.cabinet1Name || "Cabinet 1"}`, 0, 9, 1.3, 1); 
    addParagraph(`Cabinet 1 Size: ${cabinetState.cabinetSizeU}U`, 0, 9, 1.3, 1);
    addParagraph(`Cabinet 1 Mounting: ${cabinetState.cabinet1MountingType === 'floor' ? "Floor Mounted" : "Wall Mounted"}`, 0, 9, 1.3, 3); 

    if (cabinetState.isCabinet2Enabled) {
        yPos += 3; 
        addParagraph(`Cabinet 2 Name: ${cabinetState.cabinet2Name || "Cabinet 2"}`, 0, 9, 1.3, 1);
        addParagraph(`Cabinet 2 Size: ${cabinetState.cabinet2SizeU}U`, 0, 9, 1.3, 1);
        addParagraph(`Cabinet 2 Mounting: ${cabinetState.cabinet2MountingType === 'floor' ? "Floor Mounted" : "Wall Mounted"}`, 0, 9, 1.3, 3);
    }
    yPos += 8; 

    addSectionTitle("Internet Connection");
    const { externalItems1 } = cabinetState;
    // Termination Device Info
    if (externalItems1.wanAppliance) {
        const wanDef = getDefinitionById(externalItems1.wanAppliance.definitionId);
        const wanApplianceMgmt = externalItems1.wanAppliance.managementInfo;
        if (wanDef) {
            let termDeviceDesc = `Termination Device: ${wanDef.name}`;
            addParagraph(termDeviceDesc, 0, 9, 1.3, 1);
            addParagraph(`  Connection Type: ${wanApplianceMgmt?.wanConnectionType || 'Not Configured'}`, 10, 8, 1.2, 0.5);
            if (wanApplianceMgmt?.wanIpAddress) addParagraph(`  WAN IP: ${wanApplianceMgmt.wanIpAddress}`, 10, 8, 1.2, 0.5);
            if (wanApplianceMgmt?.wanProvider) addParagraph(`  Provider: ${wanApplianceMgmt.wanProvider}`, 10, 8, 1.2, 0.5);
            if (wanApplianceMgmt?.wanReference) addParagraph(`  Reference: ${wanApplianceMgmt.wanReference}`, 10, 8, 1.2, 0.5);
            
            if (wanDef.id === 'openreach-sogea-socket' && externalItems1.vdslModemAppliance) {
                const modemDef = getDefinitionById(externalItems1.vdslModemAppliance.definitionId);
                addParagraph(modemDef ? `  Modem: ${modemDef.name}` : "  Modem: VDSL Modem", 10, 8, 1.2, 0.5);
            }
        } else {
            addParagraph("Termination Device: Unknown Type", 0, 9, 1.3, 1);
        }
    } else {
        addParagraph("Termination Device: None specified.", 0, 9, 1.3, 1);
    }
    yPos += 3;

    // Primary Router Configuration
    const primaryRouter = findPrimaryRouter(cabinetState, getDefinitionById);
    if (primaryRouter) {
        const routerDef = getDefinitionById(primaryRouter.definitionId);
        const routerMgmt = primaryRouter.managementInfo;
        if (routerDef) {
            let routerTitle = `Primary Router: ${routerDef.name}`;
            if (primaryRouter.customLabel) routerTitle += ` (${primaryRouter.customLabel})`;
            addSubTitle(routerTitle, 10, 6);

            if (routerMgmt) {
                addParagraph("  WAN Details:", 10, 9, 1.2, 1);
                addParagraph(`    Connection Type: ${routerMgmt.wanConnectionType || 'Not Configured'}`, 20, 8, 1.2, 0.5);
                addParagraph(`    IP Address: ${routerMgmt.wanIpAddress || 'Not Configured'}`, 20, 8, 1.2, 0.5);
                if (routerMgmt.wanGateway) addParagraph(`    Gateway: ${routerMgmt.wanGateway}`, 20, 8, 1.2, 0.5);
                if (routerMgmt.wanDnsPrimary) addParagraph(`    Primary DNS: ${routerMgmt.wanDnsPrimary}`, 20, 8, 1.2, 0.5);
                if (routerMgmt.wanDnsSecondary) addParagraph(`    Secondary DNS: ${routerMgmt.wanDnsSecondary}`, 20, 8, 1.2, 0.5);
                if (routerMgmt.wanProvider) addParagraph(`    Provider (Router Config): ${routerMgmt.wanProvider}`, 20, 8, 1.2, 0.5);
                if (routerMgmt.wanReference) addParagraph(`    Reference (Router Config): ${routerMgmt.wanReference}`, 20, 8, 1.2, 0.5);
                
                yPos += 2;
                if (routerMgmt.subnet || routerMgmt.dhcpScopeStart || routerMgmt.dhcpScopeEnd) {
                    addParagraph("  LAN Details:", 10, 9, 1.2, 1);
                    if (routerMgmt.subnet) addParagraph(`    Subnet: ${routerMgmt.subnet}`, 20, 8, 1.2, 0.5);
                    const dhcpScopeStart = routerMgmt.dhcpScopeStart || '';
                    if (dhcpScopeStart) {
                       const dhcpScopeEnd = routerMgmt.dhcpScopeEnd || '';
                       const dhcpScopeString = `    DHCP Scope: ${dhcpScopeStart}${dhcpScopeEnd ? ` - ${routerMgmt.dhcpScopeEnd}`:''}`;
                       addParagraph(dhcpScopeString, 20, 8, 1.2, 0.5);
                    }
                } else {
                     addParagraph("  LAN Details: Not configured on router.", 10, 8, 1.2, 1);
                }
            } else {
                 addParagraph("  Router Configuration: No management details available.", 10, 8, 1.2, 1);
            }
        }
    } else {
        addParagraph("Primary Router: None found in design.", 0, 9, 1.3, 1);
    }
    yPos += 8;
    
    const interCabinetUplinks = cabinetState.connections.filter(conn =>
        conn.isUplink &&
        ((conn.source.cabinetIdentifier === 'cabinet1' && conn.target.cabinetIdentifier === 'cabinet2') ||
         (conn.source.cabinetIdentifier === 'cabinet2' && conn.target.cabinetIdentifier === 'cabinet1'))
    );

    if (interCabinetUplinks.length > 0) {
        addSectionTitle("Inter-Cabinet Uplinks");

        interCabinetUplinks.forEach(link => {
            const sourceDetails = getPlacedItemDetails(link.source.instanceId, link.source.cabinetIdentifier);
            const targetDetails = getPlacedItemDetails(link.target.instanceId, link.target.cabinetIdentifier);
            const sourcePort = sourceDetails.definition ? getPortById(sourceDetails.definition, link.source.portId) : undefined;
            const targetPort = targetDetails.definition ? getPortById(targetDetails.definition, link.target.portId) : undefined;

            if (sourceDetails.definition && targetDetails.definition && sourcePort && targetPort) {
                const sourceDeviceName = sourceDetails.definition.name + (sourceDetails.item?.customLabel ? ` (${sourceDetails.item.customLabel})` : '');
                const targetDeviceName = targetDetails.definition.name + (targetDetails.item?.customLabel ? ` (${targetDetails.item.customLabel})` : '');
                
                const sourceLocationName = sourceDetails.locationName;
                const targetLocationName = targetDetails.locationName;
                
                const linkDescription = `${sourceDeviceName} [${sourceLocationName}] (${sourcePort.label}) <=> ${targetDeviceName} [${targetLocationName}] (${targetPort.label})`;
                
                checkAndAddPage(20);
                addParagraph(linkDescription, 0, 9, 1.3, 1);
                addParagraph(`  Cable Type: ${link.cableType}${link.label ? `, Label: "${link.label}"` : ''}`, 10, 8, 1.2, 2);
            }
        });
        yPos += 8;
    }
    
    // --- EQUIPMENT SUMMARY SECTION ---
    const itemsForSummary: { 
        item: PlacedHardwareItem, 
        def: HardwareItemDefinition, 
        location: string, 
        positionInfo: string 
    }[] = [];
    
    const processItemsForSummary = (items: PlacedHardwareItem[], loc: string) => {
        items.forEach(item => {
            const def = getDefinitionById(item.definitionId);
            if (def && def.type !== 'cable-organizer') { 
                let posInfo = "";
                if (item.uPosition) {
                     posInfo = `U${item.uPosition}${def.sizeU && def.sizeU > 1 ? `-${item.uPosition + def.sizeU - 1}` : ''}`;
                } else if (item.onShelfInstanceId && item.shelfSlot) {
                    const shelfItem = [...cabinetState.itemsCabinet1, ...cabinetState.itemsCabinet2].find(s => s.instanceId === item.onShelfInstanceId);
                    const shelfDef = shelfItem ? getDefinitionById(shelfItem.definitionId) : undefined;
                    posInfo = `Shelf (${shelfDef?.name || 'Shelf'} - ${item.shelfSlot}) at U${shelfItem?.uPosition || '?'}`;
                } else if (!loc.includes("Floor") && !loc.includes("WAN Box") && !loc.includes("Modem Box") && !item.xPositionPx && !item.yPositionPx){ 
                    posInfo = "(External/Unspecified)";
                } else if (item.xPositionPx && item.yPositionPx) {
                     posInfo = `Floating`; 
                }
                itemsForSummary.push({ item, def, location: loc, positionInfo: posInfo });
            }
        });
    };

    processItemsForSummary(cabinetState.itemsCabinet1, cabinetState.cabinet1Name || "Cabinet 1");
    if (cabinetState.isCabinet2Enabled) {
        processItemsForSummary(cabinetState.itemsCabinet2, cabinetState.cabinet2Name || "Cabinet 2");
    }
    processItemsForSummary(cabinetState.externalItems1.floorItems, `Floor (${cabinetState.cabinet1Name || "Cabinet 1"})`);
    if (cabinetState.externalItems1.wanAppliance) processItemsForSummary([cabinetState.externalItems1.wanAppliance], `WAN Box (${cabinetState.cabinet1Name || "Cabinet 1"})`);
    if (cabinetState.externalItems1.vdslModemAppliance) processItemsForSummary([cabinetState.externalItems1.vdslModemAppliance], `Modem Box (${cabinetState.cabinet1Name || "Cabinet 1"})`);
    
    if (cabinetState.isCabinet2Enabled) {
        processItemsForSummary(cabinetState.externalItems2.floorItems, `Floor (${cabinetState.cabinet2Name || "Cabinet 2"})`);
        if (cabinetState.externalItems2.wanAppliance) processItemsForSummary([cabinetState.externalItems2.wanAppliance], `WAN Box (${cabinetState.cabinet2Name || "Cabinet 2"})`);
        if (cabinetState.externalItems2.vdslModemAppliance) processItemsForSummary([cabinetState.externalItems2.vdslModemAppliance], `Modem Box (${cabinetState.cabinet2Name || "Cabinet 2"})`);
    }

    if (itemsForSummary.length > 0) {
        addSectionTitle("Equipment Summary");
        itemsForSummary.forEach(({ item, def, location, positionInfo }) => {
            const customLabel = item.customLabel ? ` (${item.customLabel})` : '';
            const existingStatus = item.isExisting ? " [Existing]" : "";
            const summaryLine = `${def.name}${customLabel}${existingStatus} - ${location}${positionInfo ? `, ${positionInfo}` : ''}`;
            addParagraph(summaryLine, 0, 8, 1.3, 1); 
        });
        yPos += 8; 
    }
    // --- END EQUIPMENT SUMMARY ---


    let firstImageActualPdfHeight = 250; 
    try {
        const dims = await getImageDimensions(imageViews.allCables);
        firstImageActualPdfHeight = (dims.height * (CONTENT_WIDTH * 0.95)) / dims.width;
    } catch (e) {
        console.warn("Could not preload dimensions for the first rack image. Using fallback.", e);
    }
    
    const estimatedTotalHeightForFirstDiagramBlock = 
        RACK_DIAGRAMS_SECTION_TITLE_RESERVED_HEIGHT + 
        FIRST_IMAGE_TITLE_RESERVED_HEIGHT + 
        firstImageActualPdfHeight + 
        SPACING_AFTER_FIRST_IMAGE_CONTENT_BLOCK + 4;

    if (yPos + estimatedTotalHeightForFirstDiagramBlock > PAGE_CONTENT_END_Y) {
        pdf.addPage();
        yPos = PAGE_CONTENT_START_Y;
    }

    addSectionTitle("Rack Diagrams");
    addSubTitle("View: All Cables");
    await addImageWithOptionalKeyToPdf(imageViews.allCables, "", true, keyImageDataUrl);
    
    addSubTitle("View: No Cables");
    await addImageWithOptionalKeyToPdf(imageViews.noCables, "", true, keyImageDataUrl);
    
    addSubTitle("View: Uplinks Only");
    await addImageWithOptionalKeyToPdf(imageViews.uplinksOnly, "", true, keyImageDataUrl);
    
    yPos += 15; 

    addSectionTitle("Bill of Materials & Configuration");
    const bomItemsForPdf: { 
        item: PlacedHardwareItem, 
        def: HardwareItemDefinition, 
        location: string, 
        positionInfo: string, 
        sortKey: string 
    }[] = [];
    
    const processBomItems = (items: PlacedHardwareItem[], loc: string, prefix: string) => {
        items.forEach(item => {
            const def = getDefinitionById(item.definitionId);
            if (def && def.type !== 'cable-organizer') { 
                let posInfo = "";
                if (item.uPosition) {
                     posInfo = `U${item.uPosition}${def.sizeU && def.sizeU > 1 ? `-${item.uPosition + def.sizeU - 1}` : ''}`;
                } else if (item.onShelfInstanceId && item.shelfSlot) {
                    const shelfItem = [...cabinetState.itemsCabinet1, ...cabinetState.itemsCabinet2].find(s => s.instanceId === item.onShelfInstanceId);
                    const shelfDef = shelfItem ? getDefinitionById(shelfItem.definitionId) : undefined;
                    posInfo = `On Shelf (${shelfDef?.name || 'Unknown Shelf'} - ${item.shelfSlot}) at U${shelfItem?.uPosition || '?'}`;
                } else if (!loc.includes("Floor") && !loc.includes("WAN Box") && !loc.includes("Modem Box") && !item.xPositionPx && !item.yPositionPx){ 
                    posInfo = "(External/Unspecified)";
                } else if (item.xPositionPx && item.yPositionPx) {
                     posInfo = `Floating at (${item.xPositionPx.toFixed(0)}px, ${item.yPositionPx.toFixed(0)}px)`;
                }
                bomItemsForPdf.push({ item, def, location: loc, positionInfo: posInfo, sortKey: `${prefix}-u${String(item.uPosition || (item.onShelfInstanceId ? 998 : 999) ).padStart(3, '0')}-${def.name}` });
            }
        });
    };

    processBomItems(cabinetState.itemsCabinet1, cabinetState.cabinet1Name || "Cabinet 1", "cab1");
    if (cabinetState.isCabinet2Enabled) {
        processBomItems(cabinetState.itemsCabinet2, cabinetState.cabinet2Name || "Cabinet 2", "cab2");
    }
    processBomItems(cabinetState.externalItems1.floorItems, `Floor (${cabinetState.cabinet1Name || "Cabinet 1"})`, "ext1-floor");
    if (cabinetState.externalItems1.wanAppliance) processBomItems([cabinetState.externalItems1.wanAppliance], `WAN Box (${cabinetState.cabinet1Name || "Cabinet 1"})`, "ext1-wan");
    if (cabinetState.externalItems1.vdslModemAppliance) processBomItems([cabinetState.externalItems1.vdslModemAppliance], `Modem Box (${cabinetState.cabinet1Name || "Cabinet 1"})`, "ext1-modem");
    
    if (cabinetState.isCabinet2Enabled) {
        processBomItems(cabinetState.externalItems2.floorItems, `Floor (${cabinetState.cabinet2Name || "Cabinet 2"})`, "ext2-floor");
        if (cabinetState.externalItems2.wanAppliance) processBomItems([cabinetState.externalItems2.wanAppliance], `WAN Box (${cabinetState.cabinet2Name || "Cabinet 2"})`, "ext2-wan");
        if (cabinetState.externalItems2.vdslModemAppliance) processBomItems([cabinetState.externalItems2.vdslModemAppliance], `Modem Box (${cabinetState.cabinet2Name || "Cabinet 2"})`, "ext2-modem");
    }
    
    bomItemsForPdf.sort((a,b) => a.sortKey.localeCompare(b.sortKey));

    for (const { item, def, location, positionInfo } of bomItemsForPdf) {
      const customLabel = item.customLabel ? ` (${item.customLabel})` : '';
      const existingStatus = item.isExisting ? " [Existing]" : "";
      
      const mgmt = item.managementInfo;
      const isRouterOrGateway = def.type === 'router' || def.type === 'gateway-router';
      const isWanOrIspDevice = def.type === 'wan-termination' || def.type === 'isp-equipment';
      
      const hasWanDetailsPdf = isWanOrIspDevice || isRouterOrGateway;
      const hasLanDetailsPdf = isRouterOrGateway;
      const hasGenericMgmtPdf = ['switch', 'server', 'ups', 'ups-floor', 'pdu'].includes(def.type) || isRouterOrGateway || isWanOrIspDevice;
      const hasAnyConfigDetails = mgmt && (hasWanDetailsPdf || hasLanDetailsPdf || (hasGenericMgmtPdf && (mgmt.ipAddress || mgmt.hostname || mgmt.notes)));


      let configDetailsHeightEstimate = 0;
      if (hasAnyConfigDetails && mgmt) {
          if (hasGenericMgmtPdf && mgmt.ipAddress) configDetailsHeightEstimate += 10;
          if (hasGenericMgmtPdf && mgmt.hostname) configDetailsHeightEstimate += 10;
          if (hasWanDetailsPdf) {
              configDetailsHeightEstimate += 20; // For WAN IP and Type (always shown)
              if (mgmt.wanGateway) configDetailsHeightEstimate += 10;
              if (mgmt.wanDnsPrimary) configDetailsHeightEstimate += 10;
              if (mgmt.wanDnsSecondary) configDetailsHeightEstimate += 10;
              if (mgmt.wanProvider) configDetailsHeightEstimate += 10;
              if (mgmt.wanReference) configDetailsHeightEstimate += 10;
          }
          if (hasLanDetailsPdf) {
              if (mgmt.subnet) configDetailsHeightEstimate += 10;
              const dhcpScopeStart = mgmt.dhcpScopeStart || '';
              if (dhcpScopeStart) configDetailsHeightEstimate += 10;
          }
          if (hasGenericMgmtPdf && mgmt.notes) {
              const notesForCalc: string = mgmt.notes || ""; 
              const notesMaxWidthForCalc = CONTENT_WIDTH - (PDF_MARGIN + 20) - 10;
              configDetailsHeightEstimate += (pdf.splitTextToSize(notesForCalc, notesMaxWidthForCalc).length * 8); 
          }
          if (configDetailsHeightEstimate > 0) configDetailsHeightEstimate += 15; 
      }

      const customImageHeightEstimate = item.customImageUrl ? 85 : 0; // 80pt max height + padding
      const bomItemHeightEstimate = 20 + customImageHeightEstimate + configDetailsHeightEstimate + 8;
      checkAndAddPage(bomItemHeightEstimate); 
      
      pdf.setFontSize(10); 
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(PDF_COLORS.textSubheading);
      pdf.text(`${def.name}${customLabel}${existingStatus}`, PDF_MARGIN, yPos);
      yPos += 10; 
      pdf.setFont('helvetica', 'normal');

      pdf.setFontSize(9);
      pdf.setTextColor(PDF_COLORS.textBody);
      const locPosText = `Location: ${location}${positionInfo ? ` - ${positionInfo}` : ''}`;
      
      const bomDetailsPara: string[] = [];
      bomDetailsPara.push(`  Part No: ${def.partNumber || 'N/A'}`);

      if (!item.isExisting) {
          let itemPrice = def.price || 0;
          let poePriceInfo = '';
          if (def.canBePoE && item.isPoEConfigActive && def.poePriceIncrement) {
            itemPrice += def.poePriceIncrement;
            poePriceInfo = ` (+£${def.poePriceIncrement.toFixed(2)} PoE)`;
          }
          const priceText = def.price !== undefined ? `£${itemPrice.toFixed(2)}${poePriceInfo}` : 'N/A';
          bomDetailsPara.push(`  Price: ${priceText}`);
      }
      
      bomDetailsPara.push(`  ${locPosText}`);
      
      addParagraph(bomDetailsPara, 10, 9, 1.3, 1);

      if (item.customImageUrl) {
          pdf.setFontSize(8);
          pdf.setFont('helvetica', 'italic');
          pdf.setTextColor(PDF_COLORS.textCaption);
          pdf.text("  Custom Image:", PDF_MARGIN + 10, yPos);
          yPos += 8; 
          checkAndAddPage(85); 
          await addImageWithOptionalKeyToPdf(item.customImageUrl, `${def.name} - Custom Photo`, false);
      }
      
      if (hasAnyConfigDetails && mgmt) {
          checkAndAddPage(15); 
          pdf.setFontSize(9);
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(PDF_COLORS.textSubheading);
          pdf.text("  Configuration Details:", PDF_MARGIN + 10, yPos);
          yPos += 10; 
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(PDF_COLORS.textBody);
          const detailFontSize = 8;
          const detailIndent = 20;
          const detailLineHeight = 1.2;
          const detailSpacingAfter = 0.5;

          if (hasGenericMgmtPdf) {
            if (mgmt.ipAddress) addParagraph([`    Device IP: ${mgmt.ipAddress}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
            if (mgmt.hostname) addParagraph([`    Hostname: ${mgmt.hostname}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
          }

          if (hasWanDetailsPdf) {
            addParagraph([`    WAN IP: ${mgmt.wanIpAddress || 'Not Configured'}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
            addParagraph([`    Connection Type: ${mgmt.wanConnectionType || 'Not Configured'}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
            if (mgmt.wanGateway) addParagraph([`    WAN Gateway: ${mgmt.wanGateway}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
            if (mgmt.wanDnsPrimary) addParagraph([`    Primary DNS: ${mgmt.wanDnsPrimary}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
            if (mgmt.wanDnsSecondary) addParagraph([`    Secondary DNS: ${mgmt.wanDnsSecondary}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
            if (mgmt.wanProvider) addParagraph([`    Provider: ${mgmt.wanProvider}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
            if (mgmt.wanReference) addParagraph([`    Reference: ${mgmt.wanReference}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
          }
          
          if (hasLanDetailsPdf) {
            if (mgmt.subnet) addParagraph([`    Subnet: ${mgmt.subnet}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
            const dhcpScopeStart = mgmt.dhcpScopeStart || '';
            if (dhcpScopeStart) {
                const dhcpScopeEnd = mgmt.dhcpScopeEnd || '';
                const dhcpScopeString = `    DHCP Scope: ${dhcpScopeStart}${dhcpScopeEnd ? ` - ${dhcpScopeEnd}` : ''}`;
                addParagraph([dhcpScopeString], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
            }
          }
          
          if (hasGenericMgmtPdf && mgmt.notes) {
              const notesMaxWidth = CONTENT_WIDTH - (PDF_MARGIN + detailIndent) - 10; // Recalculate based on current indent
              const noteLines = pdf.splitTextToSize(mgmt.notes, notesMaxWidth); 
              addParagraph([`    Notes: ${noteLines[0]}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
              for(let k=1; k < noteLines.length; k++) { 
                  addParagraph([`           ${noteLines[k]}`], detailIndent, detailFontSize, detailLineHeight, detailSpacingAfter);
              }
          }
          yPos += 1; 
      }

      pdf.setDrawColor(PDF_COLORS.borderLight);
      pdf.setLineWidth(0.5);
      pdf.line(PDF_MARGIN, yPos, A4_WIDTH_PT - PDF_MARGIN, yPos);
      yPos += 6; 
    }

    // Active Port Connections Section
    if (cabinetState.connections && cabinetState.connections.length > 0) {
        yPos += 8;
        addSectionTitle('Active Port Connections');

        interface PlacedHardwareItemWithLocation extends PlacedHardwareItem {
            locationIdentifier: CabinetOrFloor;
        }
        
        const allPlacedItemsRaw: PlacedHardwareItemWithLocation[] = [
            ...cabinetState.itemsCabinet1.map(item => ({ ...item, locationIdentifier: 'cabinet1' as CabinetOrFloor })),
            ...(cabinetState.isCabinet2Enabled ? cabinetState.itemsCabinet2.map(item => ({ ...item, locationIdentifier: 'cabinet2' as CabinetOrFloor })) : []),
            ...(cabinetState.externalItems1.floorItems || []).map(item => ({...item, locationIdentifier: 'floor1' as CabinetOrFloor})),
            ...(cabinetState.isCabinet2Enabled ? (cabinetState.externalItems2.floorItems || []).map(item => ({...item, locationIdentifier: 'floor2' as CabinetOrFloor})) : []),
            ...(cabinetState.externalItems1.wanAppliance ? [{ ...cabinetState.externalItems1.wanAppliance, locationIdentifier: 'wan-box1' as CabinetOrFloor }] : []),
            ...(cabinetState.isCabinet2Enabled && cabinetState.externalItems2.wanAppliance ? [{ ...cabinetState.externalItems2.wanAppliance, locationIdentifier: 'wan-box2' as CabinetOrFloor }] : []),
            ...(cabinetState.externalItems1.vdslModemAppliance ? [{ ...cabinetState.externalItems1.vdslModemAppliance, locationIdentifier: 'vdsl-modem-box1' as CabinetOrFloor }] : []),
            ...(cabinetState.isCabinet2Enabled && cabinetState.externalItems2.vdslModemAppliance ? [{ ...cabinetState.externalItems2.vdslModemAppliance, locationIdentifier: 'vdsl-modem-box2' as CabinetOrFloor }] : []),
        ].filter(Boolean) as PlacedHardwareItemWithLocation[];

        const networkingEquipmentItems = allPlacedItemsRaw.filter(pItem => {
            const def = getDefinitionById(pItem.definitionId);
            return def && ACTIVE_DEVICE_TYPES.includes(def.type);
        });
        
        networkingEquipmentItems.forEach(placedItem => {
            const definition = getDefinitionById(placedItem.definitionId);
            if (!definition || !definition.ports || definition.ports.length === 0) {
                return; 
            }

            const activeConnectionsDetails: string[] = [];
            definition.ports.forEach(portDef => {
                const connection = cabinetState.connections.find(conn =>
                    (conn.source.instanceId === placedItem.instanceId && conn.source.portId === portDef.id && conn.source.cabinetIdentifier === placedItem.locationIdentifier) ||
                    (conn.target.instanceId === placedItem.instanceId && conn.target.portId === portDef.id && conn.target.cabinetIdentifier === placedItem.locationIdentifier)
                );

                if (connection) {
                    if (connection.isUplink) {
                        const isThisDeviceSource = connection.source.instanceId === placedItem.instanceId && connection.source.portId === portDef.id;
                        const otherEnd = isThisDeviceSource ? connection.target : connection.source;
                        const otherDeviceDetails = getPlacedItemDetails(otherEnd.instanceId, otherEnd.cabinetIdentifier);

                        if (otherDeviceDetails.item && otherDeviceDetails.definition) {
                            const otherPort = getPortById(otherDeviceDetails.definition, otherEnd.portId);
                            let detailString = `Uplink: ${portDef.label || portDef.id} (${portDef.type}) -> ${otherDeviceDetails.definition.name}`;
                            if (otherDeviceDetails.item.customLabel) detailString += ` (${otherDeviceDetails.item.customLabel})`;
                            detailString += ` - ${otherPort?.label || otherEnd.portId} (${otherPort?.type || 'N/A'})`;
                            detailString += ` at ${otherDeviceDetails.locationName}`;
                            if (connection.label) detailString += ` (Label: ${connection.label})`;
                            activeConnectionsDetails.push(detailString);
                        } else {
                            activeConnectionsDetails.push(`Uplink: ${portDef.label || portDef.id} (${portDef.type}) -> Remote device details unavailable.`);
                        }
                    } else {
                        let detailString = `Active Port: ${portDef.label || portDef.id} (${portDef.type})`;
                        if (connection.label) detailString += ` (Label: ${connection.label})`;
                        activeConnectionsDetails.push(detailString);
                    }
                }
            });

            if (activeConnectionsDetails.length > 0) {
                checkAndAddPage(15 + activeConnectionsDetails.length * 10);
                const itemName = definition.name + (placedItem.customLabel ? ` (${placedItem.customLabel})` : '');
                const itemLocation = getPlacedItemDetails(placedItem.instanceId, placedItem.locationIdentifier).locationName;

                pdf.setFontSize(10);
                pdf.setFont('helvetica', 'bold');
                pdf.setTextColor(PDF_COLORS.textSubheading);
                pdf.text(`${itemName} [${itemLocation}]`, PDF_MARGIN, yPos);
                yPos += 10; 
                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(9);
                pdf.setTextColor(PDF_COLORS.textBody);

                activeConnectionsDetails.forEach(detail => {
                    checkAndAddPage(10); 
                    addParagraph(`  - ${detail}`, 10, 9, 1.3, 1); 
                });
                yPos += 4; 
            }
        });
    }


    if (cabinetState.rackAnnotations && cabinetState.rackAnnotations.length > 0) {
        yPos += 8; 
        addSectionTitle("Rack Annotations");
        cabinetState.rackAnnotations.forEach(ann => {
            checkAndAddPage(25); 
            const cabName = ann.cabinetIdentifier === 'cabinet1' ? (cabinetState.cabinet1Name || "Cabinet 1") : (cabinetState.cabinet2Name || "Cabinet 2");
            const uRange = ann.uSpan > 1 ? `U${ann.startU}-${ann.startU + ann.uSpan - 1}` : `U${ann.startU}`;
            addParagraph([
                `${ann.type === 'groupBox' ? 'Group Box' : 'Label'}: "${ann.text || 'Untitled'}"`,
                `  Location: ${cabName}, ${uRange}`
            ], 0, 9, 1.3, 2); 
        });
    }
    
    const pageCount = pdf.internal.pages.length; 
    for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        addPageHeader(pdf, i);
        addPageFooter(pdf, i, pageCount);
    }

    pdf.save('rack_design_report.pdf');
  } catch (error) {
    console.error("Error exporting to PDF:", error);
    alert("Failed to export as PDF. Check console for details.");
  }
};
