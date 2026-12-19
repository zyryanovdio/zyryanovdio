export async function makeRenderer(device,source,format) {
 const module=device.createShaderModule({code:source})
 const report=await module.getCompilationInfo()
 const errors=report.messages.filter(m=>m.type==='error')
 if(errors.length)throw Error(errors.map(e=>e.lineNum+' '+e.message).join('\n'))
 const pipeline=await device.createRenderPipelineAsync({
  layout:'auto',vertex:{module,entryPoint:'vertex'},fragment:{module,entryPoint:'fragment',targets:[{format}]}
 })
 const buf=device.createBuffer({size:24,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
 const bindings=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:buf}}]})
 return (texture,time=0,tilt=0,turn=0,hue=0)=>{
  device.queue.writeBuffer(buf,0,new Float32Array([texture.width,texture.height,time,tilt,turn,hue]))
  const cmd=device.createCommandEncoder()
  const pass=cmd.beginRenderPass({colorAttachments:[{view:texture.createView(),loadOp:'clear',clearValue:[0,0,0,0],storeOp:'store'}]})
  pass.setPipeline(pipeline);pass.setBindGroup(0,bindings);pass.draw(3);pass.end()
  device.queue.submit([cmd.finish()])
 }
}
