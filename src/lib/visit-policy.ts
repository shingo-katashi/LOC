/** 같은 IP는 이 시간(분) 안에 한 번만 저장합니다. */
export const VISIT_DEDUP_MINUTES = 10;

/** 이 일수가 지난 방문 기록은 삭제 대상입니다. */
export const VISIT_RETENTION_DAYS = 30;

/** purge를 다시 시도하기까지 최소 간격(밀리초). */
export const PURGE_MIN_INTERVAL_MS = 60 * 60 * 1_000;