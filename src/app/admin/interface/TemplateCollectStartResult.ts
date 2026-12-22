/** 확장 프로그램에 받기 시작을 보낸 결과. started 받기 시작, needs-permission 확장 프로그램 창에서 허용을 기다림, no-extension 확장 프로그램이 응답하지 않음(없거나, 확장 프로그램만 새로고침해 이 탭과 끊김) */
export type TemplateCollectStartResult = 'started' | 'needs-permission' | 'no-extension';
