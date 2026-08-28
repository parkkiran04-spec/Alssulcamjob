import type { LunchMode } from "./menus";

export interface RestaurantDish {
  name: string;
  price: number;
}

export interface Restaurant {
  name: string;
  modes: LunchMode[];
  walkMinutes?: number;
  address?: string;
  lat?: number;
  lng?: number;
  menu?: RestaurantDish[];
}

// walkMinutes: 학교(정문 기준)에서 도보로 걸리는 시간(분)이에요. "도보" 모드가 있는
// 식당만 의미가 있고, 20분 이하인 식당만 도보 추천 후보에 들어가요.
//
// menu: 그 식당의 실제 대표 메뉴예요(이름+가격). 이 값이 있는 식당은 결과 카드에
// 이 메뉴를 그대로 보여주고, 없는 식당(아직 실제 메뉴를 안 받은 곳)은 룰렛 결과
// 메뉴 + 같은 카테고리의 다른 메뉴로 대신 보여줘요.
//
// 도보 쪽은 실제 학교 근처 식당 데이터, 배달 쪽은 아직 예시 데이터예요.
//
// lat/lng: 주소를 무료 지오코더(API 키 없는 방식)로 좌표 변환한 값이라, 건물
// 정확도까지는 아니고 도로 단위로 대략 맞는 정도예요. 지도에 표식 찍는 용도로만 써요.
export const RESTAURANTS: Record<string, Restaurant[]> = {
  "한식": [
    {
      name: "고메 밀면",
      modes: ["도보"],
      walkMinutes: 7,
      address: "부산 남구 신선로 437 1층",
      lat: 35.1124575,
      lng: 129.0957875,
      menu: [
        { name: "육전물밀면 소", price: 9000 },
        { name: "육전비빔밀면 소", price: 9000 },
      ],
    },
    {
      name: "광명집",
      modes: ["도보"],
      walkMinutes: 10,
      address: "부산 남구 신선로 458",
      lat: 35.1251046,
      lng: 129.1002056,
      menu: [
        { name: "아구찜", price: 45000 },
        { name: "아구탕", price: 15000 },
      ],
    },
    {
      name: "영덕대게생각",
      modes: ["도보"],
      walkMinutes: 10,
      address: "부산 남구 유엔평화로 165 1층 영덕대게생각",
      lat: 35.1231806,
      lng: 129.0973038,
      menu: [
        { name: "특선옥돌 모듬물회 솥밥정식", price: 25000 },
        { name: "솥밥정식", price: 15000 },
      ],
    },
    {
      name: "강가네손만두",
      modes: ["도보"],
      walkMinutes: 10,
      address: "부산 남구 유엔평화로 168 강가네손만두 동명대점",
      lat: 35.1256734,
      lng: 129.0957356,
      menu: [
        { name: "짬뽕칼국수", price: 9000 },
        { name: "떡만두국", price: 8500 },
      ],
    },
    {
      name: "육회왕자 연어공주",
      modes: ["배달"],
      address: "부산광역시 남구 유엔로 120번길 33 1층 104호(대연동)",
      menu: [
        { name: "육회", price: 15900 },
        { name: "육회비빔밥", price: 9900 },
      ],
    },
    {
      name: "도리신닭도리탕",
      modes: ["배달"],
      address: "부산광역시 남구 유엔로 127-2 101호(대연동, 대성아파트)",
      menu: [
        { name: "1인 한우곱도리탕 정식", price: 18900 },
        { name: "1인 순살닭도리탕", price: 17900 },
      ],
    },
    {
      name: "시민 청진동감자탕&갈비탕",
      modes: ["배달"],
      address: "부산광역시 남구 용당동 566-1",
      menu: [
        { name: "뼈다귀해장국", price: 14000 },
        { name: "청진동감자탕", price: 19900 },
      ],
    },
    {
      name: "한양김치찜",
      modes: ["배달"],
      address: "부산광역시 남구 수영로298번길 21 2층 205,206호(대연동)",
      menu: [
        { name: "1인 김치찜+계란찜 세트", price: 18500 },
        { name: "1인 김치찜+계란말이 세트", price: 22000 },
      ],
    },
  ],
  "양식": [
    {
      name: "네오피자",
      modes: ["도보"],
      walkMinutes: 10,
      address: "부산 남구 유엔평화로 149",
      lat: 35.1256734,
      lng: 129.0957356,
      menu: [
        { name: "페파로니 피자", price: 21000 },
        { name: "포테이토베이컨 피자", price: 23000 },
      ],
    },
    {
      name: "파스타흔",
      modes: ["도보"],
      walkMinutes: 2,
      address: "부산 남구 신선로 428, 1층 매장호",
      lat: 35.1219955,
      lng: 129.1017248,
      menu: [{ name: "베이컨까르보나라", price: 9900 }],
    },
    {
      name: "올데이파스타",
      modes: ["배달"],
      address: "부산광역시 남구 수영로196번길 71 1층 103호 일부(대연동)",
      menu: [
        { name: "스파이시 크림 파스타", price: 12900 },
        { name: "새우 알리올리오 파스타", price: 12900 },
      ],
    },
    {
      name: "잇라이트 샐러드&포케 남구점",
      modes: ["배달"],
      address: "부산광역시 남구 수영로196번길 71 103호 일부(대연동)",
      menu: [
        { name: "그릴드 비프 다이어트 도시락", price: 14900 },
        { name: "그릴드 훈제오리 다이어트 도시락", price: 12900 },
      ],
    },
    {
      name: "근본피자",
      modes: ["배달"],
      address: "부산광역시 남구 수영로298번길 39-9, 가동 1층 103,104호(대연동)",
      menu: [
        { name: "치즈폭발 반반 피자", price: 28400 },
        { name: "1인 피자", price: 22900 },
      ],
    },
    {
      name: "보울담다 샐러드&브런치",
      modes: ["배달"],
      address: "부산광역시 남구 분포로 113 1005동 1층 130호(용호동, 엘지메트로시티)",
      menu: [
        { name: "생생연어포케샐러드", price: 13900 },
        { name: "케사디아 브런치", price: 13500 },
      ],
    },
  ],
  "중식": [
    {
      name: "베이징스토리",
      modes: ["도보"],
      walkMinutes: 2,
      address: "부산 남구 신선로 428",
      lat: 35.1219955,
      lng: 129.1017248,
      menu: [
        { name: "짜장면", price: 5000 },
        { name: "짬뽕", price: 6000 },
      ],
    },
    {
      name: "이비가짬뽕",
      modes: ["도보"],
      walkMinutes: 10,
      address: "부산 남구 신선로 433",
      lat: 35.1251046,
      lng: 129.1002056,
      menu: [
        { name: "백짬뽕", price: 11000 },
        { name: "깐풍새우닭", price: 22000 },
      ],
    },
    {
      name: "선화반점",
      modes: ["도보"],
      walkMinutes: 10,
      address: "부산 남구 유엔평화로 166 선화반점",
      lat: 35.1256734,
      lng: 129.0957356,
      menu: [
        { name: "우동", price: 4000 },
        { name: "간짜장", price: 5000 },
      ],
    },
    {
      name: "차이풍",
      modes: ["배달"],
      address: "부산광역시 남구 용소로 13번길 46 2층(대연동, 은혜빌딩)",
      menu: [
        { name: "짜장면", price: 7000 },
        { name: "진사골 짬뽕", price: 10000 },
      ],
    },
    {
      name: "탕화쿵푸마라탕",
      modes: ["배달"],
      address: "부산광역시 남구 용소로7번길 42 2층(대연동)",
      menu: [
        { name: "셀프마라탕", price: 13000 },
        { name: "셀프마라샹궈", price: 20000 },
      ],
    },
    {
      name: "바베프 탕수육",
      modes: ["배달"],
      address: "부산광역시 남구 용소로7번길 15-1 1층(대연동)",
      menu: [
        { name: "찹쌀 김치 피자 탕수육", price: 19900 },
        { name: "찹쌀 깐풍육", price: 16900 },
      ],
    },
    {
      name: "신주양꼬치",
      modes: ["배달"],
      address: "부산광역시 남구 대연동 56-15(대연동)",
      menu: [
        { name: "양꼬치 10꼬치", price: 15000 },
        { name: "옥수수온면", price: 7000 },
      ],
    },
  ],
  "일식": [
    {
      name: "나베야 돈까스",
      modes: ["배달"],
      address: "부산광역시 남구 수영로298번길 21 2층 207호(대연동)",
      menu: [
        { name: "김치돈가스나베", price: 12900 },
        { name: "판모밀 세트", price: 15000 },
      ],
    },
    {
      name: "나는 카레&오믈렛",
      modes: ["배달"],
      address: "부산광역시 남구 수영로 196번길 71 1층(대연동)",
      menu: [
        { name: "트위스트에그 돈까스일식카레 오믈렛", price: 15500 },
        { name: "명란크림볶음우동", price: 9900 },
      ],
    },
    {
      name: "물회 and 회덮밥",
      modes: ["배달"],
      address: "부산광역시 남구 수영로 196번길 7(대연동)",
      menu: [
        { name: "회폭탄물회", price: 15000 },
        { name: "회폭탄덮밥", price: 15000 },
      ],
    },
    {
      name: "우연 초신선 육회와 딥스킨연어",
      modes: ["배달"],
      address: "부산광역시 남구 수영로 294 107-1호(대연동, 대연동동일스위트)",
      menu: [
        { name: "생연어", price: 15900 },
        { name: "연어 비빔밥", price: 12900 },
      ],
    },
  ],
  "패스트푸드": [
    {
      name: "맥도날드",
      modes: ["도보"],
      walkMinutes: 3,
      address: "부산 남구 용당동 524",
      lat: 35.1172098,
      lng: 129.0957209,
      menu: [
        { name: "진주 고추 크림치즈 비프 버거 세트", price: 11000 },
        { name: "맥크리스피 치킨 디럭스 세트", price: 9800 },
      ],
    },
    {
      name: "맘스터치",
      modes: ["도보"],
      walkMinutes: 2,
      address: "부산 남구 신선로 428",
      lat: 35.1219955,
      lng: 129.1017248,
      menu: [
        { name: "후덕죽통새우버거", price: 6700 },
        { name: "핫치즈밤빅싸이순살", price: 18500 },
      ],
    },
    {
      name: "타코잉닭 타코야끼&닭강정",
      modes: ["배달"],
      address: "부산광역시 남구 유엔로 211 101동 1층 101호(대연동)",
      // "오리지널 타코야키"는 받은 데이터에 가격이 빠져 있어서 일단 제외했어요.
      menu: [{ name: "닭강정", price: 14900 }],
    },
    {
      name: "666버거",
      modes: ["배달"],
      address: "부산광역시 남구 유엔로 211 101동 1층 101호(대연동)",
      menu: [
        { name: "치즈인더트랩 세트", price: 13500 },
        { name: "더머쉬룸 세트", price: 13500 },
      ],
    },
    {
      name: "이삭토스트",
      modes: ["배달"],
      address: "부산광역시 남구 용소로 28 금산빌딩 1층 일부호(대연동)",
      menu: [
        { name: "햄스페셜 토스트", price: 5100 },
        { name: "베이컨 포테이토 피자 토스트", price: 6500 },
      ],
    },
    {
      name: "쉘박스 샐러드&샌드위치",
      modes: ["배달"],
      address: "부산광역시 남구 수영로 266번길 73 1층(대연동, 위트빌딩)",
      menu: [
        { name: "호밀 리코타 닭가슴살 크랜베리 샌드위치", price: 8900 },
        { name: "청양 크림치즈 베이글 샌드위치", price: 9500 },
      ],
    },
  ],
  "분식": [
    {
      name: "훈이네 충무김밥",
      modes: ["도보"],
      walkMinutes: 12,
      address: "부산 남구 신선로 468",
      lat: 35.1251046,
      lng: 129.1002056,
      menu: [
        { name: "충무 김밥", price: 6000 },
        { name: "만두라면", price: 4500 },
      ],
    },
    {
      name: "동명식당",
      modes: ["도보"],
      walkMinutes: 16,
      address: "부산 남구 유엔평화로 113-1",
      lat: 35.1256734,
      lng: 129.0957356,
      menu: [
        { name: "김밥", price: 4000 },
        { name: "해물된장찌개", price: 9000 },
      ],
    },
    {
      name: "응큼떡볶이",
      modes: ["배달"],
      address: "부산광역시 남구 용소로 13번길 9(대연동, 해림)",
      menu: [
        { name: "응큼떡볶이", price: 8900 },
        { name: "크림떡볶이", price: 14900 },
      ],
    },
    {
      name: "플러스82",
      modes: ["배달"],
      address: "부산광역시 남구 수영로266번길 119 1층 일부호(대연동)",
      menu: [
        { name: "아메리칸 핫도그", price: 5300 },
        { name: "와플+떡볶이+캔메리카노 세트", price: 12900 },
      ],
    },
    {
      name: "동대문엽기떡볶이",
      modes: ["배달"],
      address: "부산광역시 남구 동명로 123 1층104호(용호동, 삼신스타빌라)",
      menu: [
        { name: "엽기메뉴", price: 14000 },
        { name: "엽기닭볶음탕", price: 24000 },
      ],
    },
    {
      name: "153구포국수",
      modes: ["배달"],
      address: "부산광역시 남구 용호동 371-12 1층(일부)호(용호동)",
      menu: [
        { name: "잔치국수", price: 7500 },
        { name: "153지단김밥", price: 5500 },
      ],
    },
  ],
  "도시락": [
    {
      name: "덮담 도시락카페",
      modes: ["도보"],
      walkMinutes: 16,
      address: "부산 남구 홍곡로320번길 132",
      lat: 35.1246156,
      lng: 129.0943956,
      menu: [
        { name: "아보카도 불고기 덮밥", price: 10900 },
        { name: "흑후추우삼겹덮밥", price: 10900 },
      ],
    },
    {
      name: "덮밥전문점 덮가",
      modes: ["배달"],
      address: "부산광역시 남구 수영로 298번길 21 2층 208호(대연동, 도네누)",
      menu: [
        { name: "고추장양념통삼겹덮밥 도시락", price: 12900 },
        { name: "치킨마요덮밥", price: 13500 },
      ],
    },
    {
      name: "다이어트식단 헬린이주방",
      modes: ["배달"],
      address: "부산광역시 남구 수영로266번길 86-2 1층(대연동)",
      menu: [
        { name: "닭다리살 다이어트 도시락", price: 12800 },
        { name: "목살큐브 다이어트 도시락", price: 12800 },
      ],
    },
    {
      name: "도시락도 ROCK이다",
      modes: ["배달"],
      address: "부산광역시 남구 용소로 14번길 37-1(대연동)",
      menu: [
        { name: "양념구이치밥도시락", price: 15900 },
        { name: "매운갈비찜도시락", price: 15900 },
      ],
    },
    {
      name: "한솥도시락",
      modes: ["배달"],
      address: "부산광역시 남구 용소로 48(대연3동)",
      menu: [
        { name: "빅치킨마요", price: 5800 },
        { name: "진달래 도시락", price: 10000 },
      ],
    },
  ],
};
