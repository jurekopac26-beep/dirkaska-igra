/* =====================================================================================================================================
   WORLD — Zandvoort, Nizozemska: what lies by the road past the barriers (grafika ob progi), from OpenStreetMap, on js/world-zandvoort.js
   (the builder's hook LK.extra wrapped: what is here is laid out first, so the dunes' bushes and grass, the trees and the crowds keep
   clear of it, then js/world-zandvoort.js's own parts, then this is drawn).
   Drawn: the paths and roads by the circuit (OSM highway=path/footway/bridleway/track/service within ~60 m of the road, the whole way
     out to ~72 m): the trodden trails of sand and earth through the dunes (surface=ground, the mountain-bike route), the asphalt tracks
     (surface=asphalt), the unpaved ones and the sand bridleway, the service roads (no surface tag: asphalt, assumed); the car parks
     (OSM amenity=parking, the whole outline of each within ~60 m): the asphalt ones (surface=asphalt) asphalt, the ones OSM leaves
     without a surface after PARK_B (the user's choice in the PR: (a) a trampled field, (b) asphalt); the communication tower (OSM
     man_made=tower, tower:type=communication, height 31 m) as a slim steel tube with its three antenna panels and a cabinet at its foot
     (its build is not in OSM: assumed); the golf course's tee and green by the road (OSM golf=tee/green) as mown grass.
   Kept open (docs/realizem.md: only from sources): the footbridge over the main straight (OSM man_made=bridge, its outline only: no
     height, no build); what is drawn under each road and car park is the ground of js/world-zandvoort.js as it was.
   Not drawn again: the gravel traps, the tyre walls, the barriers and the run-off (the builder's; they belong to the driving), the
     buildings, the ponds, the sand and the dunes (js/world-zandvoort.js); a way inside the barriers (where it runs on the circuit) or under
     the ground (layer < 0, the tunnel), the bars and kiosks; the fences (#844).
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL), the main API, 2026-11-22; metres, origin = the finish line, x east, z south
   (tools/zandvoort/zandvoort.json's lat0/lon0); the lines simplified to 0.25 m.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.zandvoort;
  if (!LK || typeof LK.extra !== 'function') return;

  const PARK_B = false;   // the car parks without a surface in OSM: false (a) a trampled field (worn sand, dry grass), true (b) asphalt (the user's choice, PR)
  // the tower: x, z, height; the car parks: [surface (0 asphalt, 2 none), x0, z0, x1, z1, ...]; the golf course: [0 tee, 1 green, outline];
  // the ways: [kind, x0, z0, ...]: 0 path of earth and sand, 1 track of asphalt, 2 unpaved track, 3 sand bridleway, 4 service road,
  // 5 paved path, 6 footway (no surface: paved, assumed)
  const MAST = [329, 111.6, 31];
  const PARK = [
    [2,56.6,356.2,82.4,351.6,85.8,368.2,79.9,369.1,79.6,368.2,71.4,362.6,35.1,364.2,34.7,369.3,36.1,379.9,41,405,-0.4,406.2,-71.5,409.7,-78.5,407.6,-67.5,355.8,-69.6,353.5,-71,350.5,-73.6,335.1,-78.2,328.5,-87.9,320.1,-88.8,317.1,-88.7,313.9,-74.1,268.3,-82.4,265,-69.3,234.4,-48.7,241.4,-47.4,239.1,-47.5,234.1,-43.5,226.2,-37.7,223.1,-36.6,221.2,-65.9,208.5,-47.3,156,-46.6,150,-46.1,149.6,-45.6,146,-27.4,117,-25.5,115,-5.5,119.5,14.5,125.8,31.8,129.6,46.6,131.5,56.1,129.9,55.6,125.9,62.6,124.1,86.3,116,96.6,113.5,183,87.7,186.7,99.8,166,112.2,167.2,116.1,168.6,141.3,171.1,171,172.2,174.7,169.9,175.6,155,168.5,166.5,144.9,165.4,143.6,123.7,124.1,89.7,125.6,57.8,140.5,26.4,175.8],
    [0,92.1,-162.3,136.4,-144.2,133,-135.7,130.3,-125.3,125.5,-100.8,124.6,-89.2,124.1,-61.7,124.5,-36.3,123.8,-32.5,122.1,-27.5,119.3,-22.8,115.4,-18.2,112.5,-15.7,109.2,-13.8,102.8,-10.9,55.5,6.7,46.3,10.6,43.7,10.6,36,4,41.7,-10.2,52.4,-5.9,109.7,-147,98.6,-151.6,99.2,-154.7,98.2,-157.7,96.7,-159.2,94.4,-160.2,91.1,-159.9],
    [2,-99.2,193.5,-96.6,191.5,-29.7,36.4,-69.2,19.3,-39.7,-50.4,-3.5,-36.3,-3.1,-38.5,-5.7,-39.6,-2.3,-44.1,14,-78.8,29.3,-113.6,62.8,-192.9,70.8,-213.9,111.4,-342.9,106,-347.5,94.4,-348.5,89.1,-346.2,85.1,-345.9,72.1,-349.4,64.7,-354.8,62.6,-347.7,61.3,-346.8,55.8,-346.8,52.4,-348.4,44.8,-347.8,43.7,-344,3.2,-241.7,0.2,-239.1,-2.5,-233.4,10.8,-237.6,0.1,-209.9,-6.1,-223.2,-14.7,-204.1,-51,-115,-82.6,-39.4,-86,-36.5,-100.2,-17.8,-109.1,5.1,-120.6,28,-125.7,39.4,-125.9,41.9,-120,44.4,-116.2,47.3,-118.2,50.1,-134,85.7,-133.1,87.7,-135.2,91,-139.3,102.6,-148,122.5,-156.4,140.1,-160.4,146.5,-166.6,159.1,-160,161.7,-149.6,139.2,-130.7,146.4,-143.3,168.3,-136,173.3,-126.3,179,-124.3,178,-110.7,183.6,-101.7,191.3,-100.1,193.3],
    [2,120,297.2,125.5,296.2,145,288.8,149.1,286.6,153.6,282.9,246.6,233.1,263.6,230.5,271.7,227.1,276.3,224.2,285.5,225.1,310.2,216.2,321.7,207,398.8,190.6,400.6,186.6,411.2,185.2,415.5,185.7,419,185.5,422.7,160.5,417.5,138.7,373.9,150.2,348.4,155,307.1,167.2,281.4,179.3,258.4,189.5,234.1,203.3,167.8,235.6,120.8,263.7,113.3,279,112.5,296.9],
    [2,109.4,303.4,142.2,296.4,150.2,303.9,149.5,334.3,154.5,338.9,152.9,345.7,149.1,348.2,134.9,354.2,125.9,359.7,119.4,358.7,117.6,355.4],
    [2,545.3,132.4,545.3,156.4,547.2,180.4,547,186.8,543.9,197.3,547,202.4,564,201.1,649.1,181.9,643.4,163.9,642.5,153.3,642.3,135.1],
    [0,-261.1,406,-243.9,421.7,-242.8,419.3,-240.7,418.9,-228.4,422.1,-212.4,425.5,-206.9,418.2,-201.5,407.3,-171.5,271.3,-153,206.9,-169.6,196.7,-170.7,194.4,-182.9,198.3,-181.7,198.6,-181.5,199.2,-182.4,201.5,-187.6,207.4,-200.7,218.9,-219.7,237.2,-223.4,241.7,-225.6,245.5,-229.7,260.3,-233.3,278.9,-243.1,320,-250.6,357.6]];
  const GOLF = [[1,527.3,390.4,525.1,391.2,522.8,392.4,520.9,393.9,519.4,395.5,518.2,397.5,517.8,402,518.5,404.8,519.8,405.8,521.8,406.8,523,406.9,524,408.6,525.3,409.7,527.2,410.2,528.8,410,530.7,409.4,532.4,408.4,534,406.9,535.9,402.8,536.9,399.3,536.4,395.6,534.7,392.7,530.5,390.2], [0,532.3,378.8,535.4,375.2,570.8,405.2,567,408.8]];
  const WAYS = [
    [1,531.4,5.3,499.2,20.6,469.8,33.7,423.9,49.7,406.3,55.1,401.1,57.4,394.5,58.9,388,59.5,374.5,58.4,338,52.9,292.2,45.2,280.2,42.7,272.5,39.6,252.2,28.5,227.8,18.6,206.2,9.2,179.5,-4.6,169.7,-10.4,165.6,-14.5,164,-18.1,162.3,-22.6,160.7,-31.2,157.5,-92.7,157.4,-98.6,158.3,-109,161.6,-121,180.6,-169.8,183.2,-175.3,189.7,-186.9,211.4,-222.6,216.2,-231.3,222.4,-243.5,231.1,-263.7,232.5,-268,235,-279.4,236.8,-305.3,236.5,-311.9,235.3,-319,234,-322.8,229.8,-330.2,226.6,-334.1,205.1,-352.5,201.9,-354.8,153.8,-382.5,149.4,-384.3,144.8,-385.2,140,-385.2,135.2,-384.4,131.6,-383.2,125.5,-380.1],
    [4,434.7,264.3,441.6,258.9,482.4,232.6,489.8,228.8,498.9,224.9,520.8,218.2,532.7,215.5,535.9,215.3,541.1,216.2,543.6,217.2,547.2,219.9,548.9,222.2,551.7,228.3,553.2,229.7,555,230.8,560.3,231.3],
    [4,-8.7,233.4,-21.9,160.6,-22.2,156.4,-21.9,152.3,-7.4,87.6,1.2,55.5,5.8,42,11.3,31.9,14.6,27.7,24.8,19,39.3,10],
    [3,758.4,-61.3,796.8,-31.1,823.4,-21.6,923.1,11.2],
    [4,39.3,10,54.7,2.6,86.2,-9,105.3,-15.6,110.9,-18.4,114.8,-21.7,117.1,-24.6,120.5,-32,121.4,-35.6,121.7,-39,121.4,-51.5,118.5,-63.8,118.5,-74.7,119.8,-82.2,122.6,-91.5,124,-107.9,124.9,-112.9,130.7,-136.4,145.2,-186.9],
    [4,545.8,234.9,548.2,233.2,549.5,231.7,550.4,230.3,551.1,226.7],
    [4,-18.8,138,34.4,152.5,41.2,153.8,52.1,153.2,57.6,152,156.4,117.2],
    [4,-32.3,235.7,-13.1,354],
    [4,11.5,352.7,52.2,350.2,54.3,356.5,57.3,358.7,60.2,359.2,72.4,359.4,74.2,360.2,81,365.1,82.2,366.6,83,368.6,92.7,425.9,94.5,429.8,100.6,436.4,107.5,440.6,111,443.9,113.9,448.7],
    [4,-6.5,247.3,35.3,242],
    [4,-79.9,215.9,-32.3,235.7,-28.5,236.2,-24.8,235.9,-8.7,233.4],
    [4,25.3,150.1,22.2,160.8,21.9,163.9,35.3,242,52.2,350.2],
    [4,-154.8,178.4,-139.6,183.5,-133.8,186.6,-121,194.1,-109,202.7,-100.8,207.3],
    [6,24.7,-231.4,37.8,-225.4,65.8,-214.7],
    [4,32.1,351.3,32.1,370.3,38.6,413,44.6,442,44.9,450.8,43.8,454.5,41.8,458.1,39.2,460.8,35.3,463,-28,484.3,-30.2,486.3,-31.5,488.6,-33.3,498],
    [4,-39.4,539,-43.5,567.9,-45.4,571.2,-49.1,573.8,-53.9,574.3,-78,570.2,-84.4,559.4,-101.8,549.5,-139.6,527,-178.3,498,-188.2,476],
    [0,174.6,353.2,168.8,353.4,160.5,354.8,146.5,359.7,137.5,365.1,131,370.7,127.4,375.9,126.3,378.1,128,380.5,128.3,382.4,130.3,381.2,131.5,376.5,134,374.7,136.8,374.5,143,371.1,149,370.1,151.5,368.4,157.7,362.6,161.3,360.4,163.6,359.9,166.4,360.3],
    [0,180.8,405,179.2,410.8,176.7,415.6,173.9,423.7,169.5,427.7,167,432.6,158.8,445.6,155.9,446.9,148.4,444.4,142.9,441.2,139.8,442.6,139.4,445.7,142.1,448.6,149.1,453.5,151.3,454.4,158.8,454.3,161.2,455.8,161.8,459.2,153.3,464.4,148.9,464.9,144.4,466.1,142.7,468.6,143.7,471.7,145.8,474.4,144.7,479.9,145.1,483.2,146.3,485.8,147.9,487.2,151,487.1,151.1,485.8,152.7,483.7,154.7,483.3,156.3,484.6,156.2,487,147.4,508.4,143,526.5,141.1,539.9,138.6,548.3,136.6,563.7],
    [0,67.2,586.2,43.4,576.1,37.8,574.9,33.8,571.3,30.3,568.8,28,568.4,24.9,571,23.6,572.9,25.2,576.4,24.4,579,21.7,581.8,18.7,582.3,14.2,581.2,11.1,582.7,8.3,584.7,7.4,587.3],
    [0,430,312.6,434.4,311,439.6,308.2,442.3,305.8,445.4,303.8,449.1,302.7,451.7,302.6,454.4,303.8,456.3,305.7,458,310,459.1,317.1,464.5,324.3,474.9,336.7,482.2,344.3,489.6,347.6,501.2,351.4,518,359.4,531.1,364.2],
    [0,186.3,417.6,181.8,422.7,176.4,435.3,177.8,446.4,177.2,454.5,174.8,459.4,161.3,469.5,158.7,473.4,160.8,478.6,163,482.2,166.5,482.7,171.6,479.3,174.8,473.6,174.4,465.7,183.2,456.6,191.2,447],
    [0,754.8,335.5,764.5,322.9,772.6,309.5,775.1,304.4,775.7,299.8,775.8,294.1,778.8,287.9,783.8,283.6,795,268.6,798.1,265.9,807.2,264.7,814.5,260.1,819.6,257.9,824.3,253.3,828.6,245.1,832.8,238.5,833.7,229.9,835.6,224.3,838.5,221.6,845.1,218.1,848.3,213,855.6,209.6,860.2,202.3,862,196,864.5,189.5,868.8,184.1,872.2,178.5,878.5,174.3,881.1,167.1,885.6,161.9,895.7,145.5,896.1,138.3,901.1,130.8],
    [0,899.2,63.8,891.1,59.7,884.2,54.7,881.6,50.3,880.3,46.6,875.6,39.1,872.6,32.2,872.3,27.9,871.5,24.9,870,22.7,864.1,17.8,861.6,14.4,857.3,10.3,850.7,5.4,843.3,1.2,811.6,-11.4,797.3,-17.8,783.8,-22.6,777.5,-25.7,772.1,-26.3,768.5,-25.3,763.7,-25.5,756,-31.2,749.9,-33.4,745.8,-38.1,743.9,-39,741,-42.1,735.6,-44.8,731.2,-44.5,727.5,-48.7,724.8,-49.5,721.4,-49.9,711.9,-46.8,700.9,-46.3,693.4,-44.6,684.2,-43.4,669.4,-40,658.9,-39.5,650.3,-38.1,638.9,-34.1,627.9,-32.2,600.9,-31.9,575.4,-28.6,562.9,-28.4,556.3,-29.3,549.1,-29.3,532.5,-21.5,527.1,-18.3,519.8,-15.5,513.4,-11.7,507.3,-9.1,490.1,-3.6,479.3,1.3,477.5,2.7,474.3,3.7,471.1,9,467.7,12.1,463.2,14.7,453.2,17.7,438.3,23.7,431.9,25.8,424.3,30.2,408.8,32.8,404.2,32.8,396.7,31.3,393.9,31.2,391.4,31.8,380.9,37.1,375.6,37.9,361,43.6,354.3,43.6,330.5,40.9,321.3,38.1,297.9,16.8,286.2,17.7,275.8,13.4,271.4,5.9,264.7,-0.1,258.8,-7.4,253.7,-12.5,251,-13.7,247.2,-13.1,239.6,-9.5,233.3,-4.8,228,-3.9,223.1,-6.3,206.5,-11.5,190,-18.2,186.8,-21.7,185.8,-28.4,190.7,-37.2,194.2,-46.5,194.1,-52.8,192.5,-57.8,190.1,-71.4,193.3,-82.9,197,-89.6,202,-91.8,207.5,-92.4,209.9,-93.9,210.5,-98.1,209.4,-102.1,199.9,-117.5,196.8,-124.3,192.2,-130.1,188.5,-135.6,186.4,-143.2,191.2,-164.4,195.4,-171.4,200.4,-177.9,209.5,-184.3,212.8,-188.4,213.8,-194.6,218.7,-200.4,220.3,-204,220.7,-208,217.4,-210.7,214.5,-209.9,212.7,-208.5,208.2,-202.2,200.1,-186.1,192.9,-177.8,187.4,-169,183.4,-163.5,181.4,-157.7,178,-143.4,174,-130.3,174.1,-123.8,175.1,-117.7,171.3,-104.7,167.1,-96.6,167.1,-92.1,165.7,-86.5,165.8,-78.5,167.2,-60.7,166.6,-41,167.5,-31.7,173.9,-18.8,184.4,-8.6,194.4,-4.3,198.3,-3.6,205.3,-3.6,231.2,3.7,239,6.4,246.4,7.3,258.6,3.8,262.1,3.7,264.3,5.5,265.6,10.2,266.3,15.9,267.3,18.9,272.9,24.1,275.9,27.5,278.2,31.6,281.2,35.6,285.5,37.9,299.1,39.8,307.9,43.5,313.7,44.9,325.2,46.9,338.5,48.5,351.9,48.9,398.3,47.5,409.9,45.8,418.5,42.7,440.7,29.2,460.7,21.7,469.5,15.1,474.6,12.2,478.3,11.2,485.5,11.2,488.2,9.9,491.7,7.3,510.1,4.7,531.4,5.3],
    [0,776.3,274.8,768.6,279.4,758.1,289.1,752.9,299,746.4,315.2,740.9,330.5,739.4,347,729.6,367.5,726.1,372.1,721.4,381.7,717.8,384.7,714.5,386.4,709.9,393.1,698.2,413.8,688.3,433.2,686.7,437.5],
    [0,671.5,438.2,651.7,427.4,643.6,423.3,638.9,421.5,632.4,417.7,612.3,407.6,609.8,406.8,602.8,403,599.2,401.4,589.6,400.6],
    [2,431.7,260.2,463.7,237.9,491.7,222,504.4,217.8,519.4,214.1,534,207.9,545.7,200.2],
    [0,431.7,260.2,432.4,256.6,432,251,434,247.4,436.2,245.6,439.1,244.4,444.9,240.9,455.5,236,463.2,229.5,481.1,221.5,487.6,217.8,504.5,212.7,511.5,209.7,528,208.5,542.5,206.9,552,207.2,564.3,205.9,582.7,205.7,606.7,203.1,612.1,201.9,618.6,199.8,629.5,194.4,650.2,187,654.4,184.9,657.2,182.7,661.9,177.9,666.1,172.2,668.8,163.3,668.1,155.2,666.7,149.1,663.8,142.8,658.8,135.9,650.3,132.1,629.9,128.9,569.8,125.2,541.8,124.2,530.6,129.2,526.8,130.2,523.2,132.7,520.7,133.8,515.6,141.7,512.6,144.8,510.2,149.4,505.2,164.5,505.7,169.1,507.5,171.6,508.6,171.9,509.5,171.5,510.3,170.1,512.5,163.5,514.5,155.9,515.9,153.1,524.7,142.8,526.8,141.8,528.7,141.4,530.3,141.5,531.6,142.6,531.7,143.8,530.5,146.1,526,160.4,523,168.3,523.6,178.4,526.5,184.6,527.5,189,525.1,192.7,514.3,199.5,503.1,205,484.4,212.3,477.7,217,452.1,231.7,433.2,243.8],
    [0,491.9,-36.9,488.3,-28.7,493.9,-22.2,505.4,-21.6,520.9,-25.4,532,-26.1,540.6,-32.3,550.5,-35.6,566.5,-32,606.7,-34.8,624.9,-35.2,637.5,-37.1,657.3,-43.7,693.6,-53.4,722.4,-61.6,732.2,-62.8,748,-63.6,752.2,-58,760.2,-50.6,765,-42.1,768.6,-38.7,775.2,-34.3,817.3,-14.6,827,-9.3,847.9,-1.1,852.7,2.7,858.4,5.2,860.7,3.5,863.6,3.1,867.7,6.1],
    [0,730.5,390,728.5,399.4,721.4,419.8,714.8,443.1],
    [4,74.7,218.8,77.6,207.3,79.2,203.2,81.2,200.1,83.5,198.5,88.2,197.7,91.8,198.5,94.1,199.8,97,203.9,103.9,220.8,115,248.7,115.6,252.8],
    [4,385.2,59.3,395.7,63.5,398.2,65,401,65.4,407.3,65.3,411.9,64.7,424.6,61.6,432.6,58.8,445.7,53.8,460.6,47.4,476.9,39.7,482.2,37.9,486.6,37.6,489.5,38,492.8,39,500.7,42.5],
    [2,129.1,431.1,129.3,423.9,131.5,417.2,135.4,408.5,138.1,400.9,138.1,396.3,135.5,393.3,132.7,392.6,128.2,392.5,121.7,393.2],
    [1,-37.3,591.3,-24.6,579.5,-21.9,575.4,-20.2,571.3,-16.5,558,-15,554,-12.3,551.1,-9.7,549.7,-6.3,548.7,-1.5,548.1,3.3,548.3,40.6,553.4,51.6,554.2,62.7,553.8,83.5,551.7,98.4,547.9,105.5,545,113.4,540.6,119.8,535.9,125.1,531.1,130.8,524.8,138.2,514.4,140.7,509.1,142.2,504.8,142.8,499.1,142.7,494.3,139,469.6,129.1,431.1,123.8,405.8,120.2,383.9,120.6,377.5,122,372.9,124.1,369.4,127.2,365.1,131.6,361.1,152.9,345.7,156.7,343.7,171.5,338.4],
    [4,-3.9,-42,0.9,-39.3,19.4,-71.9,37.7,-91.7],
    [4,-47.1,-57.4,-3.9,-42],
    [4,108.8,419,108.7,422.2,108,424.5,106.4,426.6,104.2,427.9,101.4,428.6,97.9,428.1,94.9,426.7,93.2,424.4,91.7,421.3],
    [1,754.8,335.5,764.3,303.3,768.5,290.9,773.9,279.1,776.3,274.8],
    [2,531.1,364.2,549.1,376.3,589.6,400.6],
    [1,431.7,260.2,434.7,264.3,450.2,282.5,460.7,297.4,467.5,308.4,476.3,318.6,492.1,335.1,500.5,342.5,511.1,350.5,531.1,364.2],
    [2,589.6,400.6,665.4,445.2],
    [1,697.7,436.6,706.8,419.8,714.7,407,719.4,401.3,730.5,390,736.3,379.7,742.6,367.1,748.9,352.5,754.8,335.5],
    [1,776.3,274.8,785.9,261,793.7,251,816.5,228.9,826.4,217.4,844.6,194.3,858.6,173.8,875.1,151.3,880.9,139.4,884.8,128,886,122.5,885.9,117.6,885.3,113.1,874.9,75.5,864.3,51.7,859.5,45.1,855.3,42.5,850.1,38.5,829.6,14.7,819.1,4.2,815,0.9,807.6,-3.4,803.9,-4.6,792.6,-6.6,715.7,-14.3,684.7,-16.5,676.4,-16.9,667,-16.7,631.9,-15.3,588.9,-12.6,574.5,-10.4,567.7,-8.8,556,-5.1,548.8,-2.4,531.4,5.3]];
  // each kind of way: half its width, its material (0 asphalt, 1 sand), its colour over the material's picture
  const GATES = [[394.9, 63.4, 10.5, 4.2]];   // (node 12153302887: x, z and the road's direction there)
  const WK = [[0.65, 1, [0.94, 0.89, 0.8]], [1.5, 0, [0.9, 0.9, 0.92]], [1.25, 1, [0.92, 0.89, 0.82]], [1.25, 1, [1.0, 0.97, 0.89]],
    [2, 0, [0.9, 0.9, 0.92]], [0.9, 0, [0.96, 0.96, 0.96]], [0.75, 0, [1.02, 1, 0.96]]];
  // the car parks: asphalt (faded, lighter than the circuit's) or (a) a trampled field: worn sand and dry grass in patches
  const PK_ASP = [1.02, 1.02, 1.04], PK_SAND = [1.1, 1.04, 0.94], PK_GRASS = [0.86, 0.92, 0.82], GOLF_C = [[0.7, 1, 0.52], [0.6, 0.98, 0.46]];
  // smooth patches (value noise on a 9 m lattice, from the place alone: the same every time, no draw from the world's random numbers)
  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const patch = (x, z) => {
    const u = x / 9, v = z / 9, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
  };
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  const asphaltAt = (x, z) => { const f = 0.94 + 0.1 * patch(x + 500, z); return PK_ASP.map(c => c * f); };
  const fieldAt = (x, z) => { const t = Math.min(1, Math.max(0, patch(x, z) * 1.6 - 0.3)); return mix(PK_SAND, PK_GRASS, t); };

  // the trampled fields' picture (256 px = PK_U m, tileable): short dry grass, trodden thin in small patches, and the cars' wheel tracks in pairs
  // along the rows (made here; how the real ones look no free source tells: an estimate)
  const PK_U = 16; let fieldT = null;
  const fieldTex = () => {
    if (fieldT) return fieldT;
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), img = g.createImageData(S, S), d = img.data, r = A.rng(5669);
    const n1 = A.nrPN(5, 5670), n2 = A.nrPN(16, 5671), n3 = A.nrPN(64, 5672), st = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const G = [124, 128, 74], D = [158, 146, 98], B = [178, 160, 120], TR = [0.13, 0.225, 0.63, 0.725];   // (green, dry, bare; the wheel tracks across the tile: 1.5 m apart, a row every 8 m)
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = i / S, v = j / S, a = n1(u, v), b = n2(u, v), f = n3(u, v), w = 0.012 * Math.sin(v * 2 * Math.PI) + 0.006 * Math.sin(v * 6 * Math.PI + 1);
      let tr = 0; for (const t of TR) { const q = Math.abs(u - t - w); tr = Math.max(tr, 1 - st(0.008, 0.026, q)); }
      const dry = st(0.3, 0.75, a * 0.5 + b * 0.5), bare = Math.min(1, st(0.62, 0.85, b * 0.6 + f * 0.4) * 0.7 + tr * (0.25 + 0.6 * st(0.25, 0.7, b)));
      const k = 0.86 + f * 0.2 + (r() - 0.5) * 0.14, o = (j * S + i) * 4;
      for (let q = 0; q < 3; q++) { const m = G[q] + (D[q] - G[q]) * dry; d[o + q] = Math.min(255, (m + (B[q] - m) * bare) * k); } d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0); fieldT = new THREE.CanvasTexture(c); fieldT.wrapS = fieldT.wrapT = THREE.RepeatWrapping; fieldT.anisotropy = 4; return fieldT;
  };

  const base = LK.extra;
  LK.extra = function (o) { const mine = lay(o); const st = base(o) || {}; st.roadside = mine; return st; };

  function lay(o) {
    const { root, scen, exclPush, CR, tex } = o, { RB, nrGround, nrNear, box, T } = A, cyl = A.cyl;
    const st = { ways: 0, wayM: 0, parkCells: 0, golfCells: 0, tower: 0, meshes: 0 };
    const past = (x, z, m) => { const n = nrNear(x, z); return n.i < 0 || n.dd >= m; };
    const near = (x, z, m) => { const n = nrNear(x, z); return n.i >= 0 && n.dd < m; };
    // what is laid on the ground goes into a mesh per material (0 asphalt, 1 sand, 2 grass) and 240 m square (fewer draws; the frame still leaves out most), so three.js leaves out of
    // the frame what is out of view (one mesh over the whole circuit was drawn every frame: ~90k indices more at every place on the lap)
    const TILE = 240, tiles = new Map();
    const rbAt = (mt, x, z) => { const key = mt + ',' + Math.floor(x / TILE) + ',' + Math.floor(z / TILE); let t = tiles.get(key); if (!t) tiles.set(key, t = { mt, rb: new RB(true, mt === 3 || mt === 1) }); return t.rb; };   // (3: the trampled fields, sand fading out at the edge)

    // the car parks are laid in 4 m cells (PC, their triangles straight between the corners), the ways in 2.5 m rows: over a car park a way
    // lies on the car park's own triangles (parkY), or it sank under them here and there and showed in pieces
    const PC = 4, PQ = PARK.map((Q) => { const P = Q.slice(1), b = [1e9, 1e9, -1e9, -1e9]; for (let k = 0; k < P.length; k += 2) { b[0] = Math.min(b[0], P[k]); b[1] = Math.min(b[1], P[k + 1]); b[2] = Math.max(b[2], P[k]); b[3] = Math.max(b[3], P[k + 1]); } return { P, b }; });
    const inPark = (x, z) => PQ.some(({ P, b }) => {
      if (x < b[0] - PC || z < b[1] - PC || x > b[2] + PC || z > b[3] + PC) return false;
      let c = false; for (let k = 0, j = P.length - 2; k < P.length; j = k, k += 2) if ((P[k + 1] > z) !== (P[j + 1] > z) && x < (P[j] - P[k]) * (z - P[k + 1]) / (P[j + 1] - P[k + 1]) + P[k]) c = !c;
      return c; });
    const CY = new Map(), cy = (i, j) => { const key = i * 100003 + j; let v = CY.get(key); if (v === undefined) CY.set(key, v = nrGround(i * PC, j * PC) + 0.08); return v; };
    const parkY = (x, z) => { const u = x / PC, v = z / PC, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, a = cy(i, j), c = cy(i + 1, j + 1);
      return fu > fv ? a + (cy(i + 1, j) - a) * fu + (c - cy(i + 1, j)) * fv : a + (cy(i, j + 1) - a) * fv + (c - cy(i, j + 1)) * fu; };
    // the ponds' cells (js/world-zandvoort.js: API.zvPond, OSM natural=water on 5 m cells): a path OSM leads through one ends at its shore
    const wet = (x, z) => { const P = A.zvPond && A.zvPond(); return !!P && P.f(x, z) > 0.15; };

    // a cell by the barriers cut along the line 1.5 m past them (whole cells left out made a saw's edge) and 0.6 m past the pit lane's outer
    // edge (the field right of the pit entry lay over half the lane, ~4070-4130 m)
    const sd = T.def.pit && T.def.pit[0] < 0 ? -1 : 1;
    const free = (x, z, m = 1.5, g = 0.6) => {   // (m: how far past the barrier, g: past the pit lane)
      const n = nrNear(x, z), i = n.i; if (i < 0) return 1; if (n.dd < m) return 0; if (!T.def.pit) return 1;
      const s = i * T.ds, u = T.pitLead(s), p = u < 0 ? T.pitAt(s) : null, hi = u >= 0 ? T.w + 0.1 + 7 * u : p ? p.lout : 0;
      if (!hi) return 1; const o = ((x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]) * sd; return o > 0 && o < hi + g ? 0 : 1; };
    const edge = (P, m, g) => {
      const n = P.length / 2, F = []; let q = 0; for (let k = 0; k < n; k++) q += F[k] = free(P[2 * k], P[2 * k + 1], m, g);
      if (q === n) return P; if (!q) return null;
      const R = [];
      for (let k = 0; k < n; k++) {
        const j = (k + 1) % n, ax = P[2 * k], az = P[2 * k + 1], bx = P[2 * j], bz = P[2 * j + 1];
        if (F[k]) R.push(ax, az);
        if (F[k] !== F[j]) { let t0 = 0, t1 = 1; for (let it = 0; it < 7; it++) { const t = (t0 + t1) / 2; if (free(ax + (bx - ax) * t, az + (bz - az) * t, m, g) === F[k]) t0 = t; else t1 = t; } R.push(ax + (bx - ax) * t0, az + (bz - az) * t0); }
      }
      return R.length < 6 ? null : R;
    };
    // where the game's barrier stands wider than the real one and runs over a way beside it for a stretch, the way goes round just past it (as the
    // marshals' huts do), at most ASIDE m off its line, easing in and out; a way that goes deeper (onto the circuit, or a corner of it) keeps its line
    const ASIDE = 6, aside = (pts, hw) => {
      const n = pts.length / 2, m = hw + 1.25, D = [], q = [];
      for (let k = 0; k < n; k++) { const o = nrNear(pts[2 * k], pts[2 * k + 1]), i = o.i, l = i < 0 ? 0 : (pts[2 * k] - T.px[i]) * T.nx[i] + (pts[2 * k + 1] - T.pz[i]) * T.nz[i]; D.push(i < 0 ? 1e9 : Math.abs(l) - (l > 0 ? T.br[i] : T.bl[i])); q.push([i, l > 0 ? 1 : -1]); }
      const G = new Float64Array(n);
      for (let a = 0; a < n;) {
        if (D[a] >= m + 2) { a++; continue; }
        let b = a, lo = 1e9; while (b < n && D[b] < m + 2) lo = Math.min(lo, D[b++]);
        if (lo < m && m - lo <= ASIDE && a && b < n) for (let k = a; k < b; k++) { const t = m - D[k]; G[k] = t > 2 ? t : (t + 2) * (t + 2) / 8; }
        a = b;
      }
      const RW = 5, M = G.map((_, k) => Math.max(...G.subarray(Math.max(0, k - RW), k + RW + 1)));   // (the widest within RW rows, then their mean: an even bend, nowhere less than G)
      for (let k = 1; k < n - 1; k++) {
        const r = Math.min(RW, k, n - 1 - k); let g = 0; for (let j = k - r; j <= k + r; j++) g += M[j] / (2 * r + 1);
        const [i, sd] = q[k]; if (g > 0 && i >= 0) { pts[2 * k] += T.nx[i] * sd * g; pts[2 * k + 1] += T.nz[i] * sd * g; }
      }
    };
    // a way's end that meets no other way and no car park (in OSM the way simply ends there): rounded, not cut square
    const loose = (W, x, z) => !inPark(x, z) && !WAYS.some((V) => { if (V === W) return false; const r = WK[V[0]][0] + 1; for (let q = 1; q + 3 < V.length; q += 2) { const ax = V[q], az = V[q + 1], ux = V[q + 2] - ax, uz = V[q + 3] - az, t = Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); if (Math.hypot(ax + ux * t - x, az + uz * t - z) < r) return true; } return false; });

    // the ways: rows of two across (the left and the right edge), every 2.5 m along, on the ground; where they run onto the circuit cut along the
    // barrier's own line (BAR m past it: the way goes under it, no square end in the grass before it);
    // a stretch goes into the tile of the row it ends at (the row before it copied there when the tile changes)
    const BAR = 0.3;
    // OSM draws a bend as a few straight pieces: rounded over BEND rows each way (the mean of the rows round it), but the way's ends, and the places
    // where another way starts or ends on it, stay where OSM has them
    const GATE = World.ext.zandvoortStavbe && World.ext.zandvoortStavbe.portals ? World.ext.zandvoortStavbe.portals() : [];
    const ENDS = WAYS.map(W => [W[1], W[2], W[W.length - 2], W[W.length - 1]]), BEND = 3;
    const bends = (W, pts) => {
      const n = pts.length / 2, q = pts.slice(), pin = [[pts[0], pts[1]], [pts[2 * n - 2], pts[2 * n - 1]]];
      WAYS.forEach((V, k) => { if (V !== W) for (const e of [0, 2]) for (let j = 1; j < W.length; j += 2) if (Math.hypot(W[j] - ENDS[k][e], W[j + 1] - ENDS[k][e + 1]) < 0.5) pin.push([W[j], W[j + 1]]); });
      for (let k = 1; k < n - 1; k++) {
        const r = Math.min(BEND, k, n - 1 - k); let x = 0, z = 0; for (let j = k - r; j <= k + r; j++) { x += q[2 * j]; z += q[2 * j + 1]; }
        let d = 1e9; for (const p of pin) d = Math.min(d, Math.hypot(q[2 * k] - p[0], q[2 * k + 1] - p[1]));
        const f = Math.min(1, d / 6); pts[2 * k] += (x / (2 * r + 1) - q[2 * k]) * f; pts[2 * k + 1] += (z / (2 * r + 1) - q[2 * k + 1]) * f;
      }
    };
    // how much wider a way gets at an end that meets the side of another way (the corners of a junction are rounded, not square): FLARE m each side at
    // the other way's edge, over the last FLARE + 2 m; 0 where it only goes on as the next way, or leaves it at a small angle
    const FLARE = 2.2, side = (W, x, z, ux, uz) => {
      for (const V of WAYS) { if (V === W || WK[V[0]][1] !== WK[W[0]][1]) continue;
        for (let q = 1; q + 3 < V.length; q += 2) {
          const ax = V[q], az = V[q + 1], vx = V[q + 2] - ax, vz = V[q + 3] - az, l = Math.hypot(vx, vz) || 1, a = ((x - ax) * vx + (z - az) * vz) / l;
          if (a < -0.1 || a > l + 0.1 || Math.abs((x - ax) * vz - (z - az) * vx) / l > 0.6 || Math.abs(ux * vx + uz * vz) / l > 0.8) continue;
          if (Math.hypot(x - V[1], z - V[2]) < 1 || Math.hypot(x - V[V.length - 2], z - V[V.length - 1]) < 1) continue;
          return [WK[V[0]][0], 1 - ((ux * vx + uz * vz) / l) ** 2]; } }
      return null; };
    const TAPER = 14, slant = (W, x, z) => {   // (the half width of the asphalt way whose side the point lies on, not its end)
      for (const V of WAYS) { if (V === W || WK[V[0]][1]) continue; if (Math.hypot(x - V[1], z - V[2]) < 1 || Math.hypot(x - V[V.length - 2], z - V[V.length - 1]) < 1) continue;
        for (let q = 1; q + 3 < V.length; q += 2) { const ax = V[q], az = V[q + 1], ux = V[q + 2] - ax, uz = V[q + 3] - az, t = Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); if (Math.hypot(ax + ux * t - x, az + uz * t - z) < 0.6) return WK[V[0]][0]; } }
      return null; };
    // the trodden sand has no edge of its own: full in its middle (SIN of its half width), thinning out into the grass by SOUT, uneven along the way
    const SIN = 0.55, SOUT = 1.2, sandAt = (col, x, z) => { const f = 0.8 + 0.34 * patch(x * 1.7 + 90, z * 1.7), g = 0.35 * Math.max(0, patch(x * 2.3, z * 2.3 + 400) - 0.55); return [col[0] * f * 0.98 * (1 - g * 0.5), col[1] * f, col[2] * f * 1.16 * (1 - g)]; };
    const wear = (x, z) => 0.42 + 0.56 * Math.min(1, Math.max(0, 1.9 * patch(x * 1.5 + 31, z * 1.5) - 0.35));
    // the service roads' asphalt: over a car park its own colour (one surface, no darker band across it), elsewhere weathered: paler and warmer where the
    // dunes' sand is blown over it, in soft patches
    const aspAt = (col, x, z) => { if (inPark(x, z)) return asphaltAt(x, z); const a = patch(x * 1.3 + 220, z * 1.3), b = patch(x * 0.5, z * 0.5 + 640), d = 0.35 + 0.65 * Math.min(1, Math.max(0, (a * 0.5 + b * 0.8 - 0.4) * 2.2)), f = 0.96 + 0.16 * a; return [col[0] * f * (1 + 0.42 * d), col[1] * f * (1 + 0.31 * d), col[2] * f * (1 + 0.1 * d)]; };
    for (const W of WAYS) {
      const [hw, mt, col] = WK[W[0]], U = mt ? 4 : 3, up = mt ? 0.1 : 0.13, pts = [], lift = [];   // (up: the asphalt over the sand where two ways cross)
      for (let q = 1; q + 3 < W.length; q += 2) {
        const ax = W[q], az = W[q + 1], bx = W[q + 2], bz = W[q + 3], L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(L / 2.5));
        for (let t = q > 1 ? 1 : 0; t <= m; t++) pts.push(ax + (bx - ax) * t / m, az + (bz - az) * t / m);
      }
      // (a way that goes under the circuit in OSM, layer -1, ends in its portal: no piece of it between the portal and the road, none missing before it)
      const gate = [0, 0]; for (const e of [0, 1]) for (const [px, pz, ox, oz] of GATE) {
        const at = (r) => { const k = e ? pts.length - 2 - 2 * r : 2 * r; return [pts[k], pts[k + 1]]; }, [x, z] = at(0); if (Math.hypot(x - px, z - pz) > 11 || pts.length < 12) continue;
        const cut = (r) => { const [a, b] = at(r); return (a - px) * ox + (b - pz) * oz < 0.8; };
        while (pts.length > 8 && cut(0)) pts.splice(e ? pts.length - 2 : 0, 2); pts.splice(e ? pts.length : 0, 0, px + ox * 0.1, pz + oz * 0.1); gate[e] = 1; }
      bends(W, pts); aside(pts, hw);
      const wd = [];   // (the half width of the rows of a rounded end)
      for (const e of [0, 1]) {
        const L = pts.length, i0 = e ? L - 2 : 0, x = pts[i0], z = pts[i0 + 1], j = e ? L - 4 : 2, ux = pts[j] - x, uz = pts[j + 1] - z, l = Math.hypot(ux, uz); if (l < 1 || gate[e] || !loose(W, x, z)) continue;
        const R = Math.min(hw, l * 0.9), add = [0.12, 0.35, 0.65, 1].map(t => [x + ux / l * R * t, z + uz / l * R * t, hw * Math.sqrt(1 - (1 - t) * (1 - t))]);
        if (e) { const n = L / 2 - 1; pts.splice(L - 2, 0, ...add.reverse().flatMap(p => [p[0], p[1]])); add.forEach((p, k) => { wd[n + k] = p[2]; }); wd[n + 4] = 0.05; }
        else { pts.splice(2, 0, ...add.flatMap(p => [p[0], p[1]])); wd[0] = 0.05; add.forEach((p, k) => { wd[1 + k] = p[2]; }); }
      }
      for (const e of [0, 1]) {   // (the rounded corners where it meets another way's side)
        const L = pts.length, i0 = e ? L - 2 : 0, j = e ? L - 4 : 2, x = pts[i0], z = pts[i0 + 1], l = Math.hypot(pts[j] - x, pts[j + 1] - z) || 1, sd = side(W, x, z, (pts[j] - x) / l, (pts[j + 1] - z) / l); if (!sd) continue; const [h, sq] = sd;   // (sq: 1 square to it, less at a slant: less of a corner to round)
        const add = [], d0 = Math.min(h, l * 0.5); for (const t of [0, 0.25, 0.55]) { const d = d0 + t * FLARE; if (d < l - 0.2) add.push([x + (pts[j] - x) / l * d, z + (pts[j + 1] - z) / l * d]); }
        if (e) pts.splice(L - 2, 0, ...add.reverse().flat()); else { pts.splice(2, 0, ...add.flat()); for (let k = wd.length; k-- > 1;) if (wd[k] != null) { wd[k + add.length] = wd[k]; delete wd[k]; } }
        for (let k = 0, n = pts.length / 2; k < n; k++) { const r = e ? n - 1 - k : k; if (r > 6) continue; const d = Math.hypot(pts[2 * k] - x, pts[2 * k + 1] - z), t = d < d0 - 0.01 ? d / d0 : Math.max(0, 1 - Math.max(0, d - d0) / (FLARE + 1)); if (t > 0 || d < d0) wd[k] = Math.max(wd[k] || 0, hw + FLARE * sq * t * t); }
      }
      // (asphalt that meets another way's end: a round cap past the point they share, so that no square corner stands out of the bend)
      if (!mt) for (const e of [0, 1]) {
        const L = pts.length, i0 = e ? L - 2 : 0, j = e ? L - 4 : 2, x = pts[i0], z = pts[i0 + 1], l = Math.hypot(pts[j] - x, pts[j + 1] - z) || 1; if (gate[e] || wd[i0 / 2] != null) continue;
        if (!WAYS.some((V, k) => V !== W && !WK[V[0]][1] && [0, 2].some(q => Math.hypot(ENDS[k][q] - x, ENDS[k][q + 1] - z) < 0.5))) continue;
        const cap = [0.45, 0.8, 0.98].map(t => [x - (pts[j] - x) / l * hw * t, z - (pts[j + 1] - z) / l * hw * t, hw * Math.sqrt(1 - t * t)]);
        if (e) cap.forEach(p => { pts.push(p[0], p[1]); wd[pts.length / 2 - 1] = p[2]; });
        else { for (let k = wd.length; k-- > 0;) if (wd[k] != null) { wd[k + 3] = wd[k]; delete wd[k]; } cap.reverse().forEach((p, k) => { pts.splice(2 * k, 0, p[0], p[1]); wd[k] = p[2]; }); }
      }
      // (a way that leaves the side of a wider or narrower one at a small angle: as wide as that one where they meet, its own width TAPER m on, no step in the edge)
      if (!mt) for (const e of [0, 1]) {
        const n = pts.length / 2, i0 = e ? n - 1 : 0, x = pts[2 * i0], z = pts[2 * i0 + 1]; if (gate[e] || wd[i0] != null) continue; const h = slant(W, x, z); if (!(h < hw)) continue;
        for (let k = 0; k < n; k++) { const d = Math.hypot(pts[2 * k] - x, pts[2 * k + 1] - z); if (Math.abs(k - i0) < 9 && d < TAPER && wd[k] == null) { const t = d / TAPER; wd[k] = h - 0.05 + (hw - h + 0.05) * t * t * (3 - 2 * t); } }
        st.taper = (st.taper || 0) + 1;
      }
      const nrm = (k) => { const k0 = Math.max(0, k - 2), k1 = Math.min(pts.length - 2, k + 2), dx = pts[k1] - pts[k0], dz = pts[k1 + 1] - pts[k0 + 1], dl = Math.hypot(dx, dz) || 1; return [-dz / dl, dx / dl]; };
      for (let k = 0; k + 2 < pts.length; k += 2) {   // (over a car park: how far its triangles rise over the way's between these two rows)
        if (!inPark(pts[k], pts[k + 1]) && !inPark(pts[k + 2], pts[k + 3])) continue;
        const a = nrm(k), b = nrm(k + 2); let m = 0;
        for (const f of [-hw, 0, hw]) {
          const ax = pts[k] + a[0] * f, az = pts[k + 1] + a[1] * f, bx = pts[k + 2] + b[0] * f, bz = pts[k + 3] + b[1] * f;
          const at = (q, n) => f ? nrGround(pts[q] + n[0] * f, pts[q + 1] + n[1] * f) : (nrGround(pts[q] + n[0] * hw, pts[q + 1] + n[1] * hw) + nrGround(pts[q] - n[0] * hw, pts[q + 1] - n[1] * hw)) / 2;
          const ya = at(k, a) + up, yb = at(k + 2, b) + up;
          for (const t of [0, 0.25, 0.5, 0.75, 1]) m = Math.max(m, parkY(ax + (bx - ax) * t, az + (bz - az) * t) + 0.04 - ya - (yb - ya) * t);
        }
        if (m > 0) { lift[k] = Math.max(lift[k] || 0, m); lift[k + 2] = Math.max(lift[k + 2] || 0, m); }
      }
      const W1 = []; for (let k = 0; k < pts.length; k += 2) W1.push(wet(pts[k], pts[k + 1]) ? 1 : 0);
      for (let a = 0; a < W1.length;) { let b = a; while (b < W1.length && W1[b] === W1[a]) b++; if (!W1[a] && b - a < 6 && b - a < W1.length) W1.fill(1, a, b); a = b; }   // (no piece under 15 m left at the water)
      const toBar = (p, q) => {
        const a = nrm(p), b = nrm(q), ha = wd[p / 2] ?? hw, hb = wd[q / 2] ?? hw, L = Math.hypot(pts[q] - pts[p], pts[q + 1] - pts[p + 1]), v0 = along - (q === cur ? L : 0);
        const dx = (pts[q] - pts[p]) / (L || 1), dz = (pts[q + 1] - pts[p + 1]) / (L || 1);
        // (the sand in three strips across, so that its edges thin out up to the barrier as well)
        for (const [f0, f1] of mt ? [[-SOUT, -SIN], [-SIN, SIN], [SIN, SOUT]] : [[-1, 1]]) {
          const P = edge([pts[p] + a[0] * ha * f0, pts[p + 1] + a[1] * ha * f0, pts[p] + a[0] * ha * f1, pts[p + 1] + a[1] * ha * f1, pts[q] + b[0] * hb * f1, pts[q + 1] + b[1] * hb * f1, pts[q] + b[0] * hb * f0, pts[q + 1] + b[1] * hb * f0], BAR, 0.1); if (!P) continue;
          const rb = rbAt(mt, (pts[p] + pts[q]) / 2, (pts[p + 1] + pts[q + 1]) / 2), n = P.length / 2, b0 = rb.n;
          for (let k = 0; k < n; k++) { const x = P[2 * k], z = P[2 * k + 1], u = x - pts[p], w = z - pts[p + 1], al = u * dx + w * dz, t = Math.min(1, Math.max(0, al / (L || 1))), la = w * dx - u * dz, h = ha + (hb - ha) * t;
            const c = mt ? [...sandAt(col, x, z), wear(x, z) * Math.min(1, Math.max(0, (SOUT - Math.abs(la) / h) / (SOUT - SIN)))] : aspAt(col, x, z);
            rb.row([[x, nrGround(x, z) + up + (lift[p] || 0) * (1 - t) + (lift[q] || 0) * t, z]], [c], [mt ? [la / U, (v0 + al) / U] : [x / U, z / U]]); }
          for (let k = 1; k + 1 < n; k++) rb.I.push(b0, b0 + k, b0 + k + 1);
        }
        exclPush((pts[p] + pts[q]) / 2, (pts[p + 1] + pts[q + 1]) / 2, hw + 1); st.bar = (st.bar || 0) + 1;
      };
      let prev = null, pi = -1, prb = null, along = 0, pAl = 0, cur = 0;
      for (let k = 0; k < pts.length; k += 2) {
        const x = pts[k], z = pts[k + 1];
        cur = k; if (k) along += Math.hypot(x - pts[k - 2], z - pts[k - 1]);
        const sw = wd[k / 2] ?? hw;
        if (!past(x, z, hw + 1.2)) {   // (by the barrier: this piece and the one before it as far as the barrier's line)
          if (!W1[k / 2]) { if (k && !W1[k / 2 - 1]) toBar(k - 2, k); if (k + 2 < pts.length && !W1[k / 2 + 1] && past(pts[k + 2], pts[k + 3], hw + 1.2)) toBar(k, k + 2); }
          prev = null; continue; }
        if (W1[k / 2]) { prev = null; exclPush(x, z, hw + 1); if (k % 4 === 0 && near(x, z, 45)) CR.avoid(x, z, hw + 0.4); continue; }
        const [nx, nz] = nrm(k), F = mt ? [-SOUT, -SIN, SIN, SOUT] : [-1, 1], row = F.map(f => [x + nx * sw * f, nrGround(x + nx * sw * f, z + nz * sw * f) + up + (lift[k] || 0), z + nz * sw * f]);
        // (the asphalt's picture by the place, not along the way: where two ways lie over each other at a fork they look the same)
        const cols = F.map((f, q) => mt ? [...sandAt(col, row[q][0], row[q][2]), Math.abs(f) > 1 ? 0 : wear(row[q][0], row[q][2]) * Math.min(1, sw / hw)] : aspAt(col, row[q][0], row[q][2])), uvs = F.map((f, q) => mt ? [sw * f / U, along / U] : [row[q][0] / U, row[q][2] / U]), rb = rbAt(mt, x, z);
        if (prev && rb !== prb) pi = rb.row(prev[0], prev[1], prev[2]);
        const r = rb.row(row, cols, uvs);
        if (prev) { rb.link(pi, r, 0, F.length - 1); st.wayM += along - pAl; } else st.ways++;
        prev = [row, cols, uvs]; pi = r; prb = rb; pAl = along; exclPush(x, z, hw + 1);
        if (k % 4 === 0 && near(x, z, 45)) CR.avoid(x, z, hw + 0.4);
      }
    }

    // the car parks and the golf course: laid on the ground in square cells (whole ones share their corners within a tile; the edge ones
    // cut to the outline, Sutherland-Hodgman, and triangulated), each in the tile of its centre; none inside the barriers
    const area = (P) => { let s = 0; for (let k = 0; k < P.length; k += 2) { const j = (k + 2) % P.length; s += P[k] * P[j + 1] - P[j] * P[k + 1]; } return s / 2; };
    const clip = (Q, x0, z0, x1, z1) => {
      let P = Q;
      for (const [ax, c, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) {
        const R = [], n = P.length / 2;
        for (let k = 0; k < n; k++) {
          const j = (k + 1) % n, px = P[2 * k], pz = P[2 * k + 1], qx = P[2 * j], qz = P[2 * j + 1];
          const pv = ((ax ? pz : px) - c) * s, qv = ((ax ? qz : qx) - c) * s;
          if (pv >= 0) R.push(px, pz);
          if ((pv >= 0) !== (qv >= 0)) { const t = pv / (pv - qv); R.push(px + (qx - px) * t, pz + (qz - pz) * t); }
        }
        if (R.length < 6) return null; P = R;
      }
      return P;
    };
    const drape = (mt, Q, C, colAt, lift, U, onCell, dir = [1, 0]) => {   // (dir: the picture turned, its u along it)
      let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
      for (let k = 0; k < Q.length; k += 2) { x0 = Math.min(x0, Q[k]); x1 = Math.max(x1, Q[k]); z0 = Math.min(z0, Q[k + 1]); z1 = Math.max(z1, Q[k + 1]); }
      const i0 = Math.floor(x0 / C), i1 = Math.floor(x1 / C), j0 = Math.floor(z0 / C), j1 = Math.floor(z1 / C), V = new Map();
      const vtx = (rb, x, z) => rb.row([[x, nrGround(x, z) + lift, z]], [colAt(x, z)], [[(x * dir[0] + z * dir[1]) / U, (z * dir[0] - x * dir[1]) / U]]);
      const cor = (rb, i, j) => { let M = V.get(rb); if (!M) V.set(rb, M = new Map()); const key = i * 100003 + j; let v = M.get(key); if (v === undefined) M.set(key, v = vtx(rb, i * C, j * C)); return v; };
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        let P = clip(Q, i * C, j * C, (i + 1) * C, (j + 1) * C); if (!P) continue;
        let cx = 0, cz = 0; for (let k = 0; k < P.length; k += 2) { cx += P[k]; cz += P[k + 1]; } cx /= P.length / 2; cz /= P.length / 2;
        const own = past(cx, cz, 1.5); P = edge(P); if (!P) { if (own) onCell(cx, cz); continue; }
        const rb = rbAt(mt, cx, cz);
        if (Math.abs(Math.abs(area(P)) - C * C) < 1e-3) { const a = cor(rb, i, j), b = cor(rb, i + 1, j), c = cor(rb, i + 1, j + 1), d = cor(rb, i, j + 1); rb.I.push(a, c, b, a, d, c); }
        else {
          const n = P.length / 2, b0 = rb.n; if (Math.abs(area(P)) < 0.01) continue;
          for (let k = 0; k < n; k++) vtx(rb, P[2 * k], P[2 * k + 1]);
          const tri = THREE.ShapeUtils.triangulateShape(Array.from({ length: n }, (_, k) => new THREE.Vector2(P[2 * k], P[2 * k + 1])), []);
          for (const [a, b, c] of tri) {
            const cr = (P[2 * b] - P[2 * a]) * (P[2 * c + 1] - P[2 * a + 1]) - (P[2 * b + 1] - P[2 * a + 1]) * (P[2 * c] - P[2 * a]);
            if (cr < 0) rb.I.push(b0 + a, b0 + b, b0 + c); else rb.I.push(b0 + a, b0 + c, b0 + b);   // (up-facing: x east, z south)
          }
        }
        if (own) onCell(cx, cz);
      }
    };
    for (const Q of PARK) {
      const asp = Q[0] === 0 || PARK_B;
      // (a field has no edge of its own on the ground: OSM's outline is where the trampled sand has faded into the grass, FADE m wide, uneven)
      const P = Q.slice(1), FADE = 7, inD = (x, z) => { let d = 1e9; for (let k = 0; k < P.length; k += 2) { const j = (k + 2) % P.length, ux = P[j] - P[k], uz = P[j + 1] - P[k + 1], t = Math.min(1, Math.max(0, ((x - P[k]) * ux + (z - P[k + 1]) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(P[k] + ux * t - x, P[k + 1] + uz * t - z)); } const n = nrNear(x, z); return n.i < 0 ? d : Math.min(d, n.dd - 1.5); };
      const soft = (x, z) => { const t = Math.min(1, Math.max(0, inD(x, z) / FADE * (0.6 + 0.8 * patch(x + 200, z)))); return [...fieldAt(x, z), t * t * (3 - 2 * t)]; };
      // (the rows, and the wheel tracks with them, along the field's longest side)
      let lm = 0, dir = [1, 0]; if (!asp) for (let k = 0; k < P.length; k += 2) { const j = (k + 2) % P.length, ux = P[j] - P[k], uz = P[j + 1] - P[k + 1], l = Math.hypot(ux, uz); if (l > lm) { lm = l; dir = [-uz / l, ux / l]; } }
      drape(asp ? 0 : 3, P, PC, asp ? asphaltAt : soft, 0.08, asp ? 3 : PK_U, (x, z) => { exclPush(x, z, 3); st.parkCells++; }, dir);
    }
    for (const Q of GOLF) drape(2, Q.slice(1), 2, () => GOLF_C[Q[0]], 0.06, 2, (x, z) => { exclPush(x, z, 1.6); st.golfCells++; });

    // the steel double swing gate across the service road (OSM barrier=swing_gate, material=steel, swing_gate:type=double), shut: two leaves of
    // tube, each hung on its post beside the asphalt (its height and rails: an estimate)
    for (const [x, z, dx, dz] of GATES) if (past(x, z, 2)) {
      const l = Math.hypot(dx, dz), ax = -dz / l, az = dx / l, rot = Math.atan2(az, ax), g = scen.get(x, z), HW = 2.25, S = [0.66, 0.68, 0.69], y0 = Math.max(nrGround(x, z), nrGround(x + ax * HW, z + az * HW), nrGround(x - ax * HW, z - az * HW)) + 0.13;
      const bar = (a, y, w, h, d) => { const X = x + ax * a, Z = z + az * a; box(g, X, y, Z, w, h, d, rot, S, S, true); };
      for (const s of [-1, 1]) {
        const X = x + ax * s * HW, Z = z + az * s * HW, yg = nrGround(X, Z) - 0.3; bar(s * HW, yg, 0.14, y0 + 1.3 - yg, 0.14);
        for (const h of [0.14, 0.62, 1.1]) bar(s * (HW / 2 + 0.01), y0 + h, HW - 0.12, 0.06, 0.06);
        for (const a of [0.06, 0.75, 1.45, HW - 0.12]) bar(s * a, y0 + 0.14, 0.05, 1.02, 0.05);
      }
      exclPush(x, z, 3); CR.avoid(x, z, 3); st.gates = (st.gates || 0) + 1;
    }

    // the tower: a steel tube tapering up, a ring of three antenna panels near its top, a grey cabinet at its foot (built as assumed)
    if (cyl && past(MAST[0], MAST[1], 3)) {
      const [x, z, h] = MAST, g = scen.get(x, z), y = nrGround(x, z) - 0.2, ST = [0.7, 0.72, 0.74], AN = [0.9, 0.9, 0.88];
      cyl(g, x, y, z, 0.55, h - 1.4, 10, ST, ST, 0.3);
      cyl(g, x, y + h - 3.2, z, 0.9, 0.12, 10, ST, ST);
      for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 + 0.4; box(g, x + Math.cos(a) * 0.85, y + h - 3.2, z + Math.sin(a) * 0.85, 0.32, 2.6, 0.14, a + Math.PI / 2, AN, AN, true); }
      box(g, x + 2.2, y, z + 0.6, 1.6, 1.7, 0.9, 0.3, [0.78, 0.8, 0.78], [0.7, 0.72, 0.7], true);
      exclPush(x, z, 4); CR.avoid(x, z, 3); st.tower = 1;
    }

    const MAT = [[tex.asphalt, 'roadside-asphalt'], [tex.sand, 'roadside-sand'], [tex.grass, 'roadside-grass'], [fieldTex(), 'roadside-field']], mats = [];
    for (const { mt, rb } of tiles.values()) {
      if (rb.empty) continue;
      const mat = mats[mt] || (mats[mt] = new THREE.MeshLambertMaterial({ map: MAT[mt][0], vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, ...(mt === 3 || mt === 1 ? { transparent: true, depthWrite: false } : {}) }));
      const m = new THREE.Mesh(rb.geometry(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = MAT[mt][1]; if (mt === 3 || mt === 1) m.renderOrder = mt === 3 ? -2 : -1;   // (the paths' sand over the trampled fields, both before everything else seen through)
      root.add(m); st.meshes++;
    }
    st.wayM = Math.round(st.wayM);
    return st;
  }
})();
