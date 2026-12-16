import {tr} from './stories.js';

export const craftStart={x:22,z:90,yaw:Math.PI/2};
export const craftStops=[
 {x:42,z:90,instruction:tr('Collect the painted scroll from the studio.','चित्रशाला से पट्टचित्र लें।','ଚିତ୍ରଶାଳାରୁ ପଟ୍ଟଚିତ୍ର ନିଅନ୍ତୁ।')},
 {x:73,z:109,instruction:tr('Carry the scroll to the packing courtyard.','पट्टचित्र पैकिंग आँगन तक ले जाएँ।','ପଟ୍ଟଚିତ୍ର ପ୍ୟାକିଂ ପ୍ରାଙ୍ଗଣକୁ ନିଅନ୍ତୁ।')},
 {x:34,z:123,instruction:tr('Deliver the wrapped scroll to the visitor gate.','पैक किया हुआ पट्टचित्र प्रवेश द्वार तक पहुँचाएँ।','ମୋଡ଼ା ପଟ୍ଟଚିତ୍ର ପ୍ରବେଶ ଦ୍ୱାରରେ ପହଞ୍ଚାନ୍ତୁ।')},
];
export const craftCopy={
 craftBest:tr('Best','सबसे तेज़','ସର୍ବୋତ୍ତମ'),
 craftRun:tr('Craft Courier','शिल्प कुरियर','କଳା ଡେଲିଭରି'),
 craftTitle:tr('Raghurajpur Craft Run','रघुराजपुर शिल्प यात्रा','ରଘୁରାଜପୁର କଳା ଯାତ୍ରା'),
 craftFinish:tr('Scroll delivered','पट्टचित्र पहुँचा दिया','ପଟ୍ଟଚିତ୍ର ପହଞ୍ଚିଲା'),
 craftInteract:tr('E · Hand over the scroll','E · पट्टचित्र सौंपें','E · ପଟ୍ଟଚିତ୍ର ଦିଅନ୍ତୁ'),
 craftPickup:tr('E · Collect the scroll','E · पट्टचित्र लें','E · ପଟ୍ଟଚିତ୍ର ନିଅନ୍ତୁ'),
 craftSlow:tr('Stop beside the marker.','निशान के पास रुकें।','ଚିହ୍ନ ପାଖରେ ରୁହନ୍ତୁ।'),
};
