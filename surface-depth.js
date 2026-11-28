// Separate coincident architectural faces in the depth buffer, without moving solids.
// Stable per-mesh offsets also cover wall junctions and frame/panel overlaps.
export function stabilizeSurfaceDepth(architecture){
 let index=0;
 architecture.traverse(object=>{
  if(!object.isMesh||object.isReflector)return;
  const units=++index;
  const previous=object.onBeforeRender;
  object.onBeforeRender=function(renderer,scene,camera,geometry,material,...rest){
   previous.call(this,renderer,scene,camera,geometry,material,...rest);
   material.polygonOffset=true;material.polygonOffsetFactor=1;material.polygonOffsetUnits=units;
  };
 });
}
