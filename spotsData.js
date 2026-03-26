/* ============================================
   대표 벚꽃 명소 데이터
   ============================================ */
const spotsData = [
  {
    id: "s-yeojwa",
    region: "진해",
    title: "여좌천 로망스다리",
    category: "대표 명소",
    bloomStart: "2026-03-26",
    fullBloom: "2026-04-01",
    bestViewingWindow: "3월 30일 ~ 4월 6일",
    description: "진해 군항제의 하이라이트. 여좌천을 따라 1.5km 벚꽃 터널이 펼쳐지며, 로망스다리 위에서 바라보는 벚꽃은 드라마 같은 풍경입니다.",
    photoTip: "다리 중앙에서 양쪽 벚꽃 터널을 담는 구도가 베스트. 야간 조명 시간(19시~22시)에 촬영하면 환상적입니다.",
    atmosphere: "로맨틱, 감성적",
    crowdLevel: "매우 혼잡 (축제 기간)",
    transport: {
      subway: "없음",
      bus: "창원 시내버스 315번 여좌동 하차",
      car: "남해고속도로 진해IC → 10분",
      parkingDifficulty: "매우 어려움",
      dayTrip: "부산에서 당일치기 가능 (약 1시간)"
    },
    tags: ["로맨틱", "야경", "포토스팟", "드라마 촬영지"],
    source: "창원시 관광포털",
    updatedAt: "2026-02-01"
  },
  {
    id: "s-yeouido",
    region: "서울",
    title: "여의도 윤중로",
    category: "대표 명소",
    bloomStart: "2026-04-02",
    fullBloom: "2026-04-08",
    bestViewingWindow: "4월 6일 ~ 4월 13일",
    description: "서울 도심 최고의 벚꽃길. 국회의사당 뒤편 1.7km 윤중로를 따라 약 1,800그루의 벚나무가 터널을 이룹니다.",
    photoTip: "이른 아침 7시 이전에 방문하면 사람 없는 벚꽃 터널 촬영 가능. 한강변에서 벚꽃+63빌딩 구도도 추천.",
    atmosphere: "도시적, 활기찬",
    crowdLevel: "매우 혼잡",
    transport: {
      subway: "5호선 여의나루역 1번 출구 / 9호선 국회의사당역 6번 출구",
      bus: "여의도 방면 다수 노선",
      car: "축제 기간 차량 통제 — 대중교통만 가능",
      parkingDifficulty: "불가 (축제 기간)",
      dayTrip: "서울 시내"
    },
    tags: ["도심", "접근성", "대규모", "한강"],
    source: "영등포구 관광안내",
    updatedAt: "2026-02-01"
  },
  {
    id: "s-seokchon",
    region: "서울",
    title: "석촌호수",
    category: "대표 명소",
    bloomStart: "2026-04-02",
    fullBloom: "2026-04-08",
    bestViewingWindow: "4월 6일 ~ 4월 13일",
    description: "롯데월드타워를 배경으로 호수 둘레를 따라 벚꽃이 만개하는 도심 속 벚꽃 명소. 호수에 비치는 벚꽃 반영도 아름답습니다.",
    photoTip: "서호 쪽에서 롯데타워+벚꽃 구도. 야간에 타워 조명과 함께 촬영하면 환상적.",
    atmosphere: "도시적, 데이트",
    crowdLevel: "혼잡",
    transport: {
      subway: "2·8호선 잠실역 10번 출구",
      bus: "잠실역 방면 다수 노선",
      car: "롯데월드몰 주차장 이용",
      parkingDifficulty: "보통 (유료)",
      dayTrip: "서울 시내"
    },
    tags: ["호수", "야경", "데이트", "도심"],
    source: "송파구 관광안내",
    updatedAt: "2026-02-01"
  },
  {
    id: "s-gyeongpo",
    region: "강릉",
    title: "경포호·경포대",
    category: "대표 명소",
    bloomStart: "2026-04-01",
    fullBloom: "2026-04-07",
    bestViewingWindow: "4월 5일 ~ 4월 12일",
    description: "경포호 4.3km 둘레길을 따라 벚꽃이 만개합니다. 고요한 호수에 비친 벚꽃 반영이 절경이며, 가까운 경포해변에서 바다도 즐길 수 있습니다.",
    photoTip: "이른 아침, 바람 없는 날 호수 반영 촬영이 최고. 경포대 누각에서 내려다보는 전경도 멋집니다.",
    atmosphere: "고요한, 자연적",
    crowdLevel: "보통",
    transport: {
      subway: "없음 (KTX 강릉역 이용)",
      bus: "강릉역에서 202번 버스",
      car: "영동고속도로 강릉IC → 20분",
      parkingDifficulty: "보통",
      dayTrip: "서울에서 KTX 당일치기 가능 (약 2시간)"
    },
    tags: ["호수", "반영", "동해", "자연"],
    source: "강릉시 관광안내",
    updatedAt: "2026-02-01"
  },
  {
    id: "s-bomun",
    region: "경주",
    title: "보문관광단지",
    category: "대표 명소",
    bloomStart: "2026-03-27",
    fullBloom: "2026-04-02",
    bestViewingWindow: "3월 31일 ~ 4월 7일",
    description: "보문호를 둘러싼 벚꽃길은 경주를 대표하는 벚꽃 명소입니다. 특히 야간에 호수에 비치는 벚꽃 조명이 환상적입니다.",
    photoTip: "보문교에서 호수+벚꽃 구도. 야간 조명 시간대 촬영 추천.",
    atmosphere: "낭만적, 역사적",
    crowdLevel: "혼잡 (축제 기간)",
    transport: {
      subway: "없음 (KTX 신경주역 이용)",
      bus: "신경주역에서 700번 버스",
      car: "경부고속도로 경주IC → 15분",
      parkingDifficulty: "보통",
      dayTrip: "부산에서 당일치기 가능 (약 1시간)"
    },
    tags: ["호수", "야간 조명", "역사", "가족"],
    source: "경주시 관광안내",
    updatedAt: "2026-02-01"
  },
  {
    id: "s-hwagae",
    region: "하동",
    title: "화개장터 십리벚꽃길",
    category: "숨은 명소",
    bloomStart: "2026-03-24",
    fullBloom: "2026-03-30",
    bestViewingWindow: "3월 28일 ~ 4월 4일",
    description: "화개장터에서 쌍계사까지 약 6km(십리)에 걸친 벚꽃 터널. '연인이 함께 걸으면 백년해로한다'는 전설의 혼례길입니다.",
    photoTip: "아침 안개가 낀 날, 벚꽃길 전경이 몽환적입니다. 섬진강변 구간도 놓치지 마세요.",
    atmosphere: "한적한, 로맨틱, 자연적",
    crowdLevel: "보통",
    transport: {
      subway: "없음",
      bus: "하동버스터미널 → 화개장터행",
      car: "남해고속도로 하동IC → 20분",
      parkingDifficulty: "보통 (임시 주차장)",
      dayTrip: "부산에서 당일치기 가능 (약 1.5시간)"
    },
    tags: ["십리벚꽃길", "연인", "자연", "전설"],
    source: "하동군 관광안내",
    updatedAt: "2026-02-01"
  },
  {
    id: "s-namsan",
    region: "서울",
    title: "남산 둘레길",
    category: "조용한 명소",
    bloomStart: "2026-04-03",
    fullBloom: "2026-04-09",
    bestViewingWindow: "4월 7일 ~ 4월 14일",
    description: "서울 도심 한가운데 자리한 남산의 벚꽃길은 여의도보다 덜 붐비면서도 도심 전망과 벚꽃을 동시에 즐길 수 있습니다.",
    photoTip: "남산케이블카 탑승 시 벚꽃 조망 가능. 소월길에서 시티뷰+벚꽃 구도 추천.",
    atmosphere: "도시+자연, 산책",
    crowdLevel: "보통",
    transport: {
      subway: "4호선 명동역 → 남산케이블카 / 6호선 녹사평역",
      bus: "남산순환버스 02, 05번",
      car: "남산 1·3호 터널 이용 (교통 혼잡)",
      parkingDifficulty: "어려움",
      dayTrip: "서울 시내"
    },
    tags: ["도심", "산책", "전망", "한적"],
    source: "서울시 관광안내",
    updatedAt: "2026-02-01"
  },
  {
    id: "s-jeju-nockeun",
    region: "제주",
    title: "녹산로 유채꽃·벚꽃길",
    category: "숨은 명소",
    bloomStart: "2026-03-20",
    fullBloom: "2026-03-26",
    bestViewingWindow: "3월 24일 ~ 3월 31일",
    description: "노란 유채꽃과 분홍 벚꽃이 도로 양쪽으로 동시에 피어 색색의 꽃 터널을 이루는 제주만의 특별한 풍경입니다.",
    photoTip: "도로 가장자리에서 양쪽 꽃길이 모두 담기는 구도가 베스트. 맑은 날 한라산 배경 촬영 가능.",
    atmosphere: "컬러풀, 동화적",
    crowdLevel: "한적",
    transport: {
      subway: "없음",
      bus: "제주 시내버스 이용 (배차 간격 김)",
      car: "렌터카 추천 — 녹산로 검색",
      parkingDifficulty: "쉬움 (도로변 주차)",
      dayTrip: "제주 시내에서 약 30분"
    },
    tags: ["유채꽃+벚꽃", "드라이브", "한라산", "제주"],
    source: "제주관광공사",
    updatedAt: "2026-02-01"
  }
];
