# 만능지도

온도, 날씨, 특이사항(사건사고·기상재해·행사)을 지도 한 장에서 보는 웹 지도입니다. 확대할수록 시·도, 시·군·구, 읍·면·동으로 나뉩니다. 첫 나라는 대한민국입니다.

공식 재난 안내가 아닙니다. 긴급할 때는 관계 기관의 안내를 따르세요.

## 자료 출처

- 날씨와 특보: 기상청
- 행정 경계: 통계청 SGIS(공공누리 제1유형), [vuski/admdongkor](https://github.com/vuski/admdongkor)(CC BY 4.0)
- 지도, 지하철, 강, 큰길, 봉우리, 명소: © OpenStreetMap contributors (ODbL), Overture Maps Foundation
- 산과 골짜기 음영: Tilezen Terrain Tiles(SRTM, GMTED2010, ETOPO1 등). ETOPO1, GMTED2010과 SRTM은 미국 NOAA와 USGS 제공
- 위성지도: EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025), CC BY-NC-SA 4.0. 비영리로만 쓸 수 있습니다
- 항공사진(1.3부터): 국토교통부 브이월드 https://www.vworld.kr (공공누리 제1유형, 제3자 권리 포함). `vworld-key.txt`의 인증키는 이 사이트 주소에만 맞춰 받은 것입니다
- 위성 구름: NASA GIBS, 히마와리 위성(일본 기상청). We acknowledge the use of imagery provided by services from NASA's Global Imagery Browse Services (GIBS), part of NASA's Earth Observing System Data and Information System (EOSDIS).
- 거리 지도(1.1부터): OpenFreeMap © OpenMapTiles, Data from OpenStreetMap
- 장소 검색 목록(1.1부터): Overture Maps Foundation Places(CDLA Permissive 2.0. Meta, Microsoft, Foursquare(Apache 2.0), AllThePlaces(CC0) 자료 포함), © OpenStreetMap contributors. 이름과 위치만 골라 다시 정리했습니다
- 예보(1.1부터): 날씨 피드에 예보가 없을 때 Open-Meteo.com(CC BY 4.0, 비상업용), MET Norway(CC BY 4.0)
- 길안내(1.2부터): 길, 차로, 제한속도, 카메라는 © OpenStreetMap contributors. `data/nav`의 길 조각은 OpenStreetMap에서 뽑아 만든 자료로 ODbL 1.0에 따라 나눕니다. 높낮이는 Terrain Tiles(Mapzen, AWS). 실시간 교통은 없고 빠진 제한속도가 많으니 표지판과 신호를 먼저 따르세요. 내 위치는 기기 밖으로 보내지 않습니다
- 지도 라이브러리: Leaflet(BSD 2-Clause), MapLibre GL JS(BSD 3-Clause), maplibre-gl-leaflet(ISC)
- 지역 저장(1.4부터): 거리 지도는 OpenFreeMap 약관이 허용하는 범위(한 번에 3,000장, 50MB)에서만 기기에 담습니다. 위성사진과 OpenStreetMap 그림 타일은 담지 않습니다
- 위치 나누기(1.4부터): 초대 링크를 가진 사람끼리만 봅니다. 위치와 이름은 기기에서 암호로 잠근 뒤 보내고, 서버는 저장하지 않습니다
- QR 그림: qrcode-generator(Kazuhiko Arase, MIT)

## 버전

첫 주소는 늘 가장 새 버전입니다. 예전 버전은 /v1.0/처럼 번호가 붙은 주소에 남아 있습니다.
