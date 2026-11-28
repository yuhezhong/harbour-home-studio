// Meshes may use one material or a material array (e.g. KYRRE's plywood faces).
// Dispose owned resources once; shared textures/materials remain available.
export function clearSceneGroup(group){
 const geometries=new Set(),materials=new Set(),maps=new Set(),targets=new Set();
 for(const root of [...group.children]){
  root.traverse(object=>{
   if(object.geometry)geometries.add(object.geometry);
   if(object.isReflector)targets.add(object.getRenderTarget());
   const list=Array.isArray(object.material)?object.material:[object.material];
   for(const material of list){
    if(!material)continue;
    if(object.userData.dynamicMaterial)materials.add(material);
    if(object.userData.disposeMap&&material.map)maps.add(material.map);
   }
  });
  group.remove(root);
 }
 for(const geometry of geometries)geometry.dispose();
 for(const material of materials)material.dispose();
 for(const map of maps)map.dispose();
 for(const target of targets)target.dispose();
}
