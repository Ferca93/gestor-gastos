let movimientos = []
let financiaciones = []
let gastosFijos = []

let saldoBase = 170.18

let grafico = null
let graficoMensual = null


const categorias = {

mercadona:"supermercado",
carrefour:"supermercado",
lidl:"supermercado",

gasolina:"coche",
repsol:"coche",
cepsa:"coche",

netflix:"suscripciones",
spotify:"suscripciones",

amazon:"tecnologia",
apple:"tecnologia",

bar:"ocio",
restaurante:"ocio"

}


function confirmar(){
return confirm("¿Estás seguro?")
}


function añadirMovimiento(){

let texto = document.getElementById("inputMovimiento").value.toLowerCase()
let metodo = document.getElementById("metodoPago").value

let partes = texto.split(" ")

let importe = parseFloat(partes[0])
let concepto = partes.slice(1).join(" ")

let match = texto.match(/(\d+)\s*(pagos|cuotas)/)

if(match){

let cuotas = parseInt(match[1])
let pagoMensual = importe / cuotas

let financiacion = {
producto:concepto,
total:importe,
cuotas:cuotas,
pago:pagoMensual
}

financiaciones.push(financiacion)

guardarDatos()
mostrarFinanciaciones()

return

}

let categoria="otros"

for(let palabra in categorias){

if(concepto.includes(palabra)){

categoria=categorias[palabra]

}

}

let movimiento = {
concepto,
importe,
metodo,
categoria,
mes:new Date().getMonth()
}

movimientos.push(movimiento)

guardarDatos()

render()

document.getElementById("inputMovimiento").value=""

}


function borrarMovimiento(index){

if(!confirmar()) return

movimientos.splice(index,1)

guardarDatos()

render()

}


function borrarFinanciacion(index){

if(!confirmar()) return

financiaciones.splice(index,1)

guardarDatos()

render()

}


function mostrarMovimientos(){

let lista = document.getElementById("listaMovimientos")
lista.innerHTML=""

movimientos.forEach((m,index)=>{

let li = document.createElement("li")

li.innerHTML=`
<span>${m.concepto} | ${m.categoria} | ${m.metodo} | ${m.importe}€</span>
<button class="borrar" onclick="borrarMovimiento(${index})">X</button>
`

lista.appendChild(li)

})

}


function mostrarFinanciaciones(){

let lista=document.getElementById("listaFinanciaciones")
lista.innerHTML=""

financiaciones.forEach((f,index)=>{

let li=document.createElement("li")

li.innerHTML=`
<span>${f.producto} | ${f.cuotas} cuotas | ${f.pago.toFixed(2)}€/mes</span>
<button class="borrar" onclick="borrarFinanciacion(${index})">X</button>
`

lista.appendChild(li)

})

}


function totalCredito(){

let total=0

movimientos.forEach(m=>{

if(m.metodo==="credito"){

total+=m.importe

}

})

return total

}


function mostrarCredito(){

document.getElementById("totalCredito").innerText=
totalCredito().toFixed(2)+" €"

}


function mostrarSaldo(){

let totalCuenta=0

movimientos.forEach(m=>{

if(m.metodo==="cuenta"){

totalCuenta+=m.importe

}

})

let saldo=saldoBase-totalCuenta

document.getElementById("saldo").innerText=saldo.toFixed(2)+" €"

}


function mostrarDisponible(){

let credito=totalCredito()

let financiado=0

financiaciones.forEach(f=>{
financiado+=f.pago
})

let saldoTexto=document.getElementById("saldo").innerText
let saldo=parseFloat(saldoTexto)

let disponible=saldo-credito-financiado

document.getElementById("disponibleReal").innerText=
disponible.toFixed(2)+" €"

}


function actualizarSaldo(){

let nuevo=parseFloat(document.getElementById("nuevoSaldo").value)

if(!isNaN(nuevo)){

saldoBase=nuevo

localStorage.setItem("saldoBase",saldoBase)

render()

}

}


function dibujarGrafico(){

let datos={}

movimientos.forEach(m=>{

if(!datos[m.categoria]){

datos[m.categoria]=0

}

datos[m.categoria]+=m.importe

})

let ctx=document.getElementById("graficoCategorias")

if(grafico) grafico.destroy()

grafico=new Chart(ctx,{
type:'pie',
data:{
labels:Object.keys(datos),
datasets:[{data:Object.values(datos)}]
}
})

}


function graficoMes(){

let meses=new Array(12).fill(0)

movimientos.forEach(m=>{
meses[m.mes]+=m.importe
})

let ctx=document.getElementById("graficoMensual")

if(graficoMensual) graficoMensual.destroy()

graficoMensual=new Chart(ctx,{
type:'bar',
data:{
labels:["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"],
datasets:[{
label:"Gastos",
data:meses
}]
}
})

}


function guardarDatos(){

localStorage.setItem("movimientos",JSON.stringify(movimientos))
localStorage.setItem("financiaciones",JSON.stringify(financiaciones))
localStorage.setItem("gastosFijos",JSON.stringify(gastosFijos))

}


function cargarDatos(){

let datos=localStorage.getItem("movimientos")
if(datos) movimientos=JSON.parse(datos)

let datosFin=localStorage.getItem("financiaciones")
if(datosFin) financiaciones=JSON.parse(datosFin)

let saldoGuardado=localStorage.getItem("saldoBase")
if(saldoGuardado) saldoBase=parseFloat(saldoGuardado)

}


function render(){

mostrarMovimientos()
mostrarFinanciaciones()
mostrarSaldo()
mostrarCredito()
mostrarDisponible()
dibujarGrafico()
graficoMes()

}


cargarDatos()

render()