# Routine UX 개선 계획 (v2)

## 화면 흐름

```
Home (Cycle 리스트)
  |
  +-- [+ New Cycle] -> 새 사이클 생성
  |
  +-- [Cycle 카드 탭] -> Workout 화면
        |
        +-- Day 카드 선택 -> 세트 트래킹
        +-- Start Workout -> 진행 -> Finish Workout
        +-- 뒤로가기 -> Home
```

## Home 탭 (Cycle 카드 리스트)

```
┌──────────────────────────────────────┐
│         [ + New Cycle ]              │
│                                      │
│  ┌────────────────────────────────┐  │
│  │ Cycle 3 (5 Day)       3/5     │  │  <- 진행 중
│  │ Apr 4 ~               ●●●○○  │  │
│  │ SQ 335 BP 330 DL 420 OHP 195 │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │ Cycle 2 (5 Day)       5/5 v  │  │  <- 완료
│  │ Mar 24 ~ Mar 31       ●●●●●  │  │
│  │ SQ 330 BP 325 DL 415 OHP 195 │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │ Cycle 1 (5 Day)       3/5    │  │  <- 미완료 종료
│  │ Mar 17 ~ Mar 21       ●●●○○  │  │
│  │ SQ 325 BP 320 DL 410 OHP 190 │  │
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
```

- Cycle은 캘린더 주와 무관. 유저가 +로 시작
- 2주 걸려도 OK, 중간에 포기해도 OK
- 카드에 TM 간략 표시 (dim)
- 진행 중 카드 탭 -> Workout 화면 진입
- 완료/과거 카드 탭 -> 읽기 전용 요약

## Workout 화면 (Cycle 내부)

```
┌──────────────────────────────────────┐
│  < Back          Cycle 3             │
│                                      │
│  [D1 v] [D2 v] [D3*] [D4] [D5]     │
│                                      │
│  OHP + Incline Bench     00:32:15    │
│                                      │
│  OHP (T1)                            │
│  #  Weight  Reps  Prev     RPE  F v  │
│  1  150     5     145x5    6     [v] │
│  2  165     3     165x3    7     [v] │
│  3  185     1+    185x2         [ ]  │
│  ...                                 │
│                                      │
│       [ Finish Workout ]             │
└──────────────────────────────────────┘
```

## 데이터 구조

```javascript
state = {
  ...settings,
  trainingMax: { squat, bench, deadlift, ohp },

  // Cycle 리스트
  cycles: [
    {
      id: 1,
      routine: '5 Day',
      startDate: '2026-03-17',
      endDate: '2026-03-21',    // null이면 진행 중
      trainingMax: { squat: 325, bench: 320, ... },  // 시작 시점 TM
      days: [
        { templateId: 'bench_volume', completed: true, date: '2026-03-17', ... },
        { templateId: 'squat_heavy', completed: true, date: '2026-03-18', ... },
        { templateId: 'ohp_heavy', completed: true, date: '2026-03-20', ... },
        { templateId: 'deadlift_heavy', completed: false },
        { templateId: 'bench_heavy', completed: false },
      ]
    },
    ...
  ],

  // 진행 중 워크아웃
  activeWorkout: { cycleId, dayIndex, startedAt, sets: {...} },

  // History는 cycles.days에서 파생 (별도 저장 불필요)
  // -> History 탭에서는 모든 cycles의 completed days를 날짜 역순으로 표시
};
```

## Cycle 생명주기

1. **+ New Cycle** 탭
   - 현재 TM으로 새 Cycle 생성
   - 현재 루틴(4/5/6일)에 맞는 Day 슬롯 생성
2. **Day 선택 -> Start Workout**
   - activeWorkout 시작
3. **Finish Workout**
   - 해당 Day 완료 처리 + 세트 기록 저장
   - 모든 Day 완료 시 -> Cycle 완료 + TM 자동 증량
4. **새 Cycle 시작 (이전 미완료)**
   - 이전 Cycle은 미완료 상태로 남음
   - TM 증량 없이 현재 TM으로 새 Cycle 시작

## TM 자동 증량
- Cycle의 **모든** Day를 완료했을 때만 발동
- 각 T1 AMRAP 기록 기준으로 계산
- 미완료 Cycle에서는 증량 없음

## Prev 칼럼
- 템플릿 ID 기준, 모든 Cycle에서 가장 최근 완료 기록

## 탭 구조 (5탭)

| 탭 | 내용 |
|----|------|
| Home | Cycle 카드 리스트 + New Cycle |
| History | 모든 완료 Day를 날짜 역순 리스트 |
| TM | 리프트별 TM 테이블 + 그래프 |
| Settings | TM, 루틴, 단위, 휴식시간, 진행 규칙 |
| Macro | 매크로 계산기 |
