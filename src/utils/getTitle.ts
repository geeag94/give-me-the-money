export function getTitle(balance: number): { title: string; comment: string } {
  if (balance >= 1_000_000_000) {
    return { title: '은하계 영앤리치', comment: '너도 이제 영앤리치. 스페이스바 눌러주세요.' }
  }
  if (balance >= 500_000_000) {
    return { title: '국힙 원탑', comment: '국힙 1위! 스우파 섭외 ㄱㄱ' }
  }
  if (balance >= 200_000_000) {
    return { title: '차트 인 주자', comment: '이제 신촌 클럽은 갈 수 있어!' }
  }
  if (balance >= 50_000_000) {
    return { title: '언더그라운드 루키', comment: '무명 래퍼의 시작은 늘 이렇지.' }
  }
  return { title: '잔바리 래퍼', comment: '형... 이 정도면 거지 아니야?' }
}
