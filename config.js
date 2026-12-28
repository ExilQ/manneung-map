// 자료 주소. 비워 두면 data/ 안의 저장본만 보여 준다.
window.MAP_CONFIG={
  weather:'https://raw.githubusercontent.com/ExilQ/world-weather-feed/data',
  events:'',               // 예: https://....up.railway.app
  countries:['KR'],
  tiles:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  sat:'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/Himawari_AHI_Band13_Clean_Infrared/default/{t}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png',  // 비우면 구름 버튼이 사라진다
  satMap:'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2025_3857/default/g/{z}/{y}/{x}.jpg',  // CC BY-NC-SA 4.0: 돈을 버는 사이트에는 못 쓴다
  hideNewsOnly:true        // 사용 허락을 확인하기 전까지 켜 둔다. true면 언론 제목 목록으로만 알게 된 소식을 숨긴다
};
