import {loadCar} from './car.js'

export const vehicles=['porsche','gt','car','nocturne', 'fastback', 'carbon', 'zonda', 'aventador', 'amg', 'hybrid', 'daytona']
export const labels=['Porsche 911 Turbo S','Obsidian GT','Velocity SP–01','Toyota GR Supra Widebody', '1969 Ford Mustang Mach 1', 'Koenigsegg Carbon', 'Pagani Zonda R', 'Lamborghini Aventador Roadster', 'Mercedes-AMG GT3', 'All-Terrain Hybrid Concept', 'Ferrari Daytona SP3']

// Keep the three original cars hot. New shells are requested only on demand.
export function garage(stock,attach){
  const cache=new Map(stock.map((car,i)=>[i,Promise.resolve(car)]))
  return function prepare(index){
    if(!vehicles[index])return Promise.reject(new Error('Unknown vehicle'))
    if(!cache.has(index)){
      const task=loadCar(vehicles[index]).then(car=>{
        car.root.name=labels[index]
        car.root.visible=false
        attach(car)
        stock[index]=car
        return car
      }).catch(error=>{cache.delete(index);throw error})
      cache.set(index,task)
    }
    return cache.get(index)
  }
}
