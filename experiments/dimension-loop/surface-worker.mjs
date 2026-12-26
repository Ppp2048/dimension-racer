// Keep the desktop graphics driver's texture convention, including atlas alpha.
// Work on compressed blobs in a worker. Drawing an HTMLImageElement to a
// bitmap in the garage thread blocks input on the largest Valdora panoramas.
// Let two decodes overlap without expanding the entire set at once.
const lanes=[Promise.resolve(),Promise.resolve()]
self.onmessage=({data})=>{
 const lane=data.id%lanes.length
 lanes[lane]=lanes[lane].then(async()=>{
   const {id,url,half,maxSide}=data
   try{
     const response=await fetch(url)
     if(!response.ok)throw Error('Surface HTTP '+response.status)
     const options={imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}
     let image=await createImageBitmap(await response.blob(),options)
     let width=image.width,height=image.height
     if(half||Math.max(width,height)>maxSide){
       do{
         width=Math.max(1,width>>1);height=Math.max(1,height>>1)
       }while(Math.max(width,height)>maxSide)
       const original=image
       try{
         image=await createImageBitmap(original,{resizeWidth:width,resizeHeight:height,
           resizeQuality:'medium',premultiplyAlpha:'none',colorSpaceConversion:'none'})
       }finally{original.close()}
     }
     self.postMessage({id,image},[image])
   }catch{self.postMessage({id})}
 })
}
