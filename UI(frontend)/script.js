window.map = null;

document.addEventListener("DOMContentLoaded", function () {

let currentLang = "en";
let realTimeRain = 0; // Chennai's overall reading, used only in the Current Weather panel
let riskRanking = [];
let markers = [];

const currentMonth = new Date().toLocaleString('default', { month: 'short' });
const currentYear = new Date().getFullYear();



window.map = L.map('map',{zoomControl:false}).setView([13.0,80.0],9);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
attribution:'&copy; OpenStreetMap contributors'
}).addTo(map);

L.control.zoom({position:'bottomright'}).addTo(map);



const districtData={
Chennai:[13.0827,80.2707],
Tiruvallur:[13.1400,79.9100],
Chengalpattu:[12.6900,79.9800],
Kancheepuram:[12.8400,79.7000]
};

const districtTranslations={
en:{Chennai:"Chennai",Tiruvallur:"Tiruvallur",Chengalpattu:"Chengalpattu",Kancheepuram:"Kancheepuram"},
ta:{Chennai:"சென்னை",Tiruvallur:"திருவள்ளூர்",Chengalpattu:"செங்கல்பட்டு",Kancheepuram:"காஞ்சிபுரம்"}
};

const translations={
en:{
title:"Flood Monitoring System",
weather:"Current Weather",
legend:"Flood Risk Level",
rankingRisk:"High Risk Districts",
rankingRain:"High Rainfall Districts",
search:"Search District..."
},
ta:{
title:"வெள்ள கண்காணிப்பு அமைப்பு",
weather:"தற்போதைய வானிலை",
legend:"வெள்ள அபாய நிலை",
rankingRisk:"அபாய மாவட்டங்கள்",
rankingRain:"அதிக மழை மாவட்டங்கள்",
search:"மாவட்டம் தேடவும்..."
}
};



fetch("https://api.open-meteo.com/v1/forecast?latitude=13.0827&longitude=80.2707&current=temperature_2m,wind_speed_10m,precipitation")
.then(res=>res.json())
.then(data=>{

document.getElementById("temperature").innerText=data.current.temperature_2m+" °C";
document.getElementById("condition").innerText=data.current.wind_speed_10m+" km/h";

realTimeRain=data.current.precipitation;

document.getElementById("realtimeRain").innerText=realTimeRain+" mm";



fetch(`http://127.0.0.1:8000/predict?year=${currentYear}&month=${currentMonth}`)
.then(res=>res.json())
.then(apiData=>{

const predictedRain = apiData.predicted_rainfall || 0;

loadDistrictMarkers(predictedRain);

})
.catch(err => {

console.error("API failed:", err);


loadDistrictMarkers(0);

});

});



// Fetch live current precipitation for one district's own coordinates
async function fetchDistrictRain(lat, lon){

try{
const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=precipitation`);
const data = await res.json();
return data.current.precipitation || 0;
}catch(err){
console.error("District weather fetch failed:", err);
return 0;
}

}



async function loadDistrictMarkers(predictedRain){

for (const district of Object.keys(districtData)) {

const [lat, lon] = districtData[district];


const districtRealRain = await fetchDistrictRain(lat, lon);

const marker=L.circleMarker(districtData[district],{
radius:12,
fillOpacity:0.8,
weight:2
}).addTo(map);

markers.push({marker,district});

marker.on("click",function(){
map.flyTo(districtData[district],11,{animate:true,duration:1.2});
});

marker.bindTooltip(districtTranslations[currentLang][district],{
permanent:true,
direction:"top"
}).openTooltip();



const hybridRain=(predictedRain*0.7)+(districtRealRain*0.3);

let floodRisk="Safe";

if(hybridRain>800||districtRealRain>60) floodRisk="Severe Flood Risk";
else if(hybridRain>200||districtRealRain>25) floodRisk="Moderate Risk";

let fillColor=floodRisk==="Safe"?"green":floodRisk==="Moderate Risk"?"orange":"red";

marker.setStyle({fillColor,color:fillColor});



marker.on("mouseover",function(){

const translatedDistrict=districtTranslations[currentLang][district];

const riskText=currentLang==="en"
?floodRisk
:floodRisk==="Safe"
?"பாதுகாப்பானது"
:floodRisk==="Moderate Risk"
?"மிதமான அபாயம்"
:"கடுமையான அபாயம்";

const badgeClass=floodRisk==="Safe"
?"risk-safe"
:floodRisk==="Moderate Risk"
?"risk-moderate"
:"risk-severe";

marker.bindPopup(`
<div>
<h3>${translatedDistrict}</h3>
<p><strong>${currentLang==="en"?"Month":"மாதம்"}:</strong> ${currentMonth}</p>
<p><strong>${currentLang==="en"?"Predicted Rainfall":"முன்னறிவிக்கப்பட்ட மழை"}:</strong> ${hybridRain.toFixed(2)} mm</p>
<p><strong>${currentLang==="en"?"Real-Time Rain":"நேரடி மழை"}:</strong> ${districtRealRain} mm</p>
<p><strong>${currentLang==="en"?"Flood Risk":"வெள்ள அபாயம்"}:</strong></p>
<div class="risk-badge ${badgeClass}">
${riskText}
</div>
</div>
`).openPopup();

});

marker.on("mouseout",function(){
marker.closePopup();
});

riskRanking.push({district,rainfall:hybridRain,risk:floodRisk});

}

updateRanking();

}



function updateRanking(){

const rankingDiv=document.getElementById("rankingList");
const rankingTitle=document.querySelector("#rankingPanel h3");

riskRanking.sort((a,b)=>b.rainfall-a.rainfall);

const risky=riskRanking.filter(d=>d.risk!=="Safe");

rankingTitle.innerText=risky.length>0?translations[currentLang].rankingRisk:translations[currentLang].rankingRain;

rankingDiv.innerHTML="";

(risky.length?risky:riskRanking.slice(0,3)).forEach((d,index)=>{

rankingDiv.innerHTML+=`
<div class="risk-item">
<span>${index+1}. ${districtTranslations[currentLang][d.district]}</span>
<span>${d.rainfall.toFixed(2)} mm</span>
</div>
`;

});

}



const input=document.getElementById("districtSearch");
const suggestions=document.getElementById("suggestions");

input.addEventListener("input",function(){

const value=this.value.toLowerCase().trim();
suggestions.innerHTML="";

if(!value){
suggestions.style.display="none";
return;
}

const matches=Object.keys(districtData).filter(district=>{
const en=districtTranslations.en[district].toLowerCase();
const ta=districtTranslations.ta[district].toLowerCase();
return en.includes(value)||ta.includes(value);
});

matches.forEach(match=>{
const div=document.createElement("div");
div.classList.add("suggestion-item");
div.textContent=districtTranslations[currentLang][match];

div.onclick=()=>{
input.value=districtTranslations[currentLang][match];
suggestions.style.display="none";

map.flyTo(districtData[match],11,{animate:true,duration:1.2});
};

suggestions.appendChild(div);
});

suggestions.style.display=matches.length?"block":"none";

});



document.getElementById("langToggle").addEventListener("click",function(){

currentLang=currentLang==="en"?"ta":"en";

document.querySelector("#dashboard h2").innerText=translations[currentLang].title;
document.querySelector("#weatherPanel h3").innerText=translations[currentLang].weather;
document.querySelector("#legend h4").innerText=translations[currentLang].legend;

document.getElementById("districtSearch").placeholder=translations[currentLang].search;

document.getElementById("legendSafe").innerText=currentLang==="en"?"Safe":"பாதுகாப்பானது";
document.getElementById("legendModerate").innerText=currentLang==="en"?"Moderate Risk":"மிதமான அபாயம்";
document.getElementById("legendSevere").innerText=currentLang==="en"?"Severe Flood Risk":"கடுமையான அபாயம்";

this.innerText=currentLang==="en"?"தமிழ்":"English";

markers.forEach(obj=>{
obj.marker.setTooltipContent(districtTranslations[currentLang][obj.district]);
});

updateRanking();

});



function updateDateTime(){
const now=new Date();
document.getElementById("datetime").innerHTML=
`<strong>${now.toLocaleTimeString('en-IN')}</strong> | ${now.toLocaleDateString('en-IN')}`;
}

setInterval(updateDateTime,1000);
updateDateTime();

});