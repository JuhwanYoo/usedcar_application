import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { InfoNote } from '@/components/ui/InfoNote';
import { Screen } from '@/components/ui/Screen';
import { BATTERY_WARRANTY_AS_OF } from '@/data/batteryWarranty';
import {
  ACQUISITION_TAX,
  CAR_TAX,
  FUEL_PRICES_AS_OF,
  INSURANCE_MODEL,
  MAINTENANCE_MODEL,
  PRICE_CALIBRATION,
  PRICE_MODEL,
  REGISTRATION_EXTRA_WON,
  RULES_AS_OF,
} from '@/data/rules';
import { BATTERY_WARRANTY_ENDING_YEARS } from '@/domain/battery';
import { formatNumber, formatPercent, formatWon, formatWonAsManwon } from '@/domain/format';
import { spacing } from '@/theme';

const percent = (ratio: number, digits = 0) => formatPercent(ratio, digits);

/** 보험 연령 구간을 '만 24~25세' 형태로. 구간표는 나이가 많은 쪽부터 적혀 있다 */
function describeAgeBand(minAge: number): string {
  const bands = INSURANCE_MODEL.ageBands;
  const index = bands.findIndex((band) => band.minAge === minAge);
  if (index <= 0) return `만 ${minAge}세 이상`;
  return `만 ${minAge}~${bands[index - 1].minAge - 1}세`;
}

function getAgeBandFactor(minAge: number): number {
  return INSURANCE_MODEL.ageBands.find((band) => band.minAge === minAge)?.factor ?? 1;
}

/** 전기차 취득세 감면 한도를 '2026년 140만원, 2027년 90만원…' 형태로 */
function describeEvRelief(): string {
  return Object.entries(ACQUISITION_TAX.evReliefCapWonByYear)
    .map(([year, cap]) => `${year}년 ${formatWonAsManwon(cap)}`)
    .join(', ');
}

export default function GuideScreen() {
  const [small, mid, large] = CAR_TAX.brackets;
  const retention = PRICE_MODEL.baseRetention;
  const importRetention = PRICE_MODEL.importRetention;

  return (
    <Screen safeBottom testID="guide-screen">
      <InfoNote>
        {RULES_AS_OF} 기준이에요. 세금은 현행 세법대로 계산하고, 시세·보험료·정비비는 공개된 요율표가 없어 평균적인
        수준으로 잡은 추정 모델을 써요.
      </InfoNote>

      <Section title="시세" tag="추정">
        <Bullet>신차 가격 × 연식별 잔존율 × 주행거리 보정 × 사고 이력 보정으로 계산해요.</Bullet>
        <Bullet>
          잔존율은 국산차와 수입차를 따로 봐요. 국산 가솔린 중형 세단은 1년 {percent(retention[1])}, 3년{' '}
          {percent(retention[3])}, 5년 {percent(retention[5])}, 10년 {percent(retention[10])}, 수입 중형 세단은 1년{' '}
          {percent(importRetention[1])}, 3년 {percent(importRetention[3])}, 5년 {percent(importRetention[5])}, 10년{' '}
          {percent(importRetention[10])}를 기준으로 하고, 차급·차체·연료·차종별 인기에 따라 더 빠르거나 느리게
          떨어지도록 보정해요.
        </Bullet>
        <Bullet>
          이 기준은 {PRICE_CALIBRATION.asOf}에 중고차 회사들이 공개한 시세 자료{' '}
          {formatNumber(PRICE_CALIBRATION.referenceCount)}건과 맞춰 봤어요. 맞춰 본 차종은 평균{' '}
          {percent(PRICE_CALIBRATION.fittedError)} 안쪽, 그 밖의 차종은 평균 {percent(PRICE_CALIBRATION.unseenError)}{' '}
          안팎 차이가 났어요. 전기차, 나온 지 1~2년 된 차, 가장 높은 트림은 차이가 더 클 수 있어요.
        </Bullet>
        <Bullet>
          주행거리는 1년에 {formatNumber(PRICE_MODEL.averageAnnualKm)}km를 평균으로 보고, 1만km 차이마다{' '}
          {percent(PRICE_MODEL.mileagePenaltyPer10k, 1)}씩 더하거나 빼요(최대 -{percent(PRICE_MODEL.mileageMaxPenalty)},
          +{percent(PRICE_MODEL.mileageMaxBonus)}).
        </Bullet>
        <Bullet>
          사고 이력은 단순교환 -{percent(1 - PRICE_MODEL.accidentFactor.minor)}, 사고(골격) -
          {percent(1 - PRICE_MODEL.accidentFactor.major)}를 적용해요.
        </Bullet>
        <Bullet>실제 거래 데이터가 아니에요. 옵션·색상·관리 상태·지역에 따라 실제 시세와 차이가 날 수 있어요.</Bullet>
        <Bullet>
          시세 화면의 엔카·케이카 매물 보기 버튼을 누르면 같은 차종·연식의 매물 검색 화면이 브라우저에서 열려요. 두
          회사는 차값과 제휴하지 않은 다른 회사이고, 차값은 그 매물이나 가격을 가져오지 않아요.
        </Bullet>
      </Section>

      <Section title="자동차세" tag="세법">
        <Bullet>
          비영업용 승용차 기준(지방세법 제127조): 배기량 {formatNumber(small.maxCc)}cc 이하 cc당 {small.wonPerCc}원,{' '}
          {formatNumber(mid.maxCc)}cc 이하 {mid.wonPerCc}원, 그 초과 {large.wonPerCc}원.
        </Bullet>
        <Bullet>여기에 지방교육세 {percent(CAR_TAX.educationTaxRate)}가 더해져요.</Bullet>
        <Bullet>
          차령 {CAR_TAX.ageReductionStartsAt}년차부터 해마다 {percent(CAR_TAX.ageReductionPerYear)}씩, 최대{' '}
          {percent((CAR_TAX.ageReductionMaxAge - CAR_TAX.ageReductionStartsAt + 1) * CAR_TAX.ageReductionPerYear)}까지
          줄어요.
        </Bullet>
        <Bullet>
          전기차는 배기량과 관계없이 연 {formatWonAsManwon(CAR_TAX.flatForElectric)}(+지방교육세)이고 차령 경감이 없어요.
        </Bullet>
        <Bullet>
          픽업트럭은 화물차로 등록돼요. 적재량 1톤 이하 비영업용 화물차는 배기량·연료와 관계없이 연{' '}
          {formatWon(CAR_TAX.cargoFlatWon)}이고, 지방교육세와 차령 경감이 없어요.
        </Bullet>
        <Bullet>1월에 한꺼번에 내면 2~12월분 세액의 {percent(CAR_TAX.annualPrepayRate)}를 공제받아요.</Bullet>
        <Bullet>연식을 최초 등록 연도로 보고 계산해요. 실제 고지액은 최초 등록일에 따라 조금 다를 수 있어요.</Bullet>
      </Section>

      <Section title="취득세·등록 비용" tag="세법">
        <Bullet>
          취득세는 차량 가격의 {percent(ACQUISITION_TAX.rate)}(경차 {percent(ACQUISITION_TAX.lightCarRate)}, 픽업트럭 같은
          화물차 {percent(ACQUISITION_TAX.cargoRate)})예요.
        </Bullet>
        <Bullet>
          경차는 {formatWonAsManwon(ACQUISITION_TAX.lightCarReliefCapWon)}까지 감면돼요(
          {ACQUISITION_TAX.lightCarReliefUntilYear}년 말까지).
        </Bullet>
        <Bullet>
          전기차 감면 한도: {describeEvRelief()}. 2027년 이후 한도는 2026년 12월 국회에서 논의된 개정안 기준이라, 확정
          내용을 꼭 확인해 주세요.
        </Bullet>
        <Bullet>
          실제 과세표준은 신고한 거래 가격과 시가표준액 중 큰 금액이라, 싸게 샀더라도 세금은 더 나올 수 있어요.
        </Bullet>
        <Bullet>
          이전등록 부대비용은 인지·번호판·매도비 등을 합쳐 {formatWonAsManwon(REGISTRATION_EXTRA_WON)}으로 가정했어요.
          지역마다 다른 공채 매입 비용은 넣지 않았어요.
        </Bullet>
      </Section>

      <Section title="보험료" tag="추정">
        <Bullet>
          차급별 기본 담보 보험료(경차 {formatWonAsManwon(INSURANCE_MODEL.liabilityBaseWon.light)} ~ 대형{' '}
          {formatWonAsManwon(INSURANCE_MODEL.liabilityBaseWon.large)})에 차량 가격으로 계산한 자차 보험료를 더하고,
          나이·가입경력·운전자 범위·사고 이력·주행거리 계수를 곱해요.
        </Bullet>
        <Bullet>
          {describeAgeBand(35)}, 가입경력 3년 이상, 무사고, 본인 한정을 기준(× 1.00)으로 잡았어요. 예를 들어{' '}
          {describeAgeBand(24)}는 × {getAgeBandFactor(24).toFixed(2)}, 신규 가입은 ×{' '}
          {INSURANCE_MODEL.experienceFactor.none.toFixed(2)}예요.
        </Bullet>
        <Bullet>
          보험사가 공개하는 연령별 요율표가 없어 일반적인 수준으로 잡은 값이에요. 결과는 ±
          {percent(INSURANCE_MODEL.range)} 범위로 함께 보여줘요.
        </Bullet>
        <Bullet>
          픽업트럭은 화물차라 개인용이 아닌 업무용 자동차보험에 가입해요. 요율이 달라 이 추정과 차이가 더 클 수 있어요.
        </Bullet>
        <Bullet>실제 보험료는 보험다모아(e-insmarket.or.kr)에서 보험사별로 비교해 보세요.</Bullet>
      </Section>

      <Section title="연료비" tag="계산">
        <Bullet>공인 복합연비와 연료 단가로 계산해요: 연간 주행거리 ÷ 연비 × 단가.</Bullet>
        <Bullet>
          단가 기본값은 {FUEL_PRICES_AS_OF} 전국 평균(오피넷)이고, 전기는 공공 충전기 완속·급속 요금 사이의 값을 썼어요.
          더보기 탭에서 바꿀 수 있어요.
        </Bullet>
        <Bullet>실제 연비는 운전 습관과 도로 사정에 따라 공인 연비보다 낮게 나오는 경우가 많아요.</Bullet>
      </Section>

      <Section title="정비·소모품비" tag="추정">
        <Bullet>
          엔진오일·타이어·브레이크·배터리·정기검사 등을 합친 평균 비용이에요. 국산 가솔린, 차령 4~6년, 연{' '}
          {formatNumber(MAINTENANCE_MODEL.referenceAnnualKm)}km 기준으로 경차{' '}
          {formatWonAsManwon(MAINTENANCE_MODEL.baseWon.light)} ~ 대형 {formatWonAsManwon(MAINTENANCE_MODEL.baseWon.large)}
          이에요.
        </Bullet>
        <Bullet>
          수입차는 × {MAINTENANCE_MODEL.originFactor.import}, 전기차는 × {MAINTENANCE_MODEL.fuelFactor.ev}, 차령이 오래될수록
          더 많이 드는 것으로 보정해요.
        </Bullet>
        <Bullet>사고 수리나 큰 고장(변속기·엔진, 전기차의 고전압 배터리 등) 비용은 들어 있지 않아요.</Bullet>
      </Section>

      <Section title="전기차 배터리 보증" tag="제조사 기준">
        <Bullet>
          전기차를 고르면 시세 화면에 제조사의 고전압 배터리 보증과 남은 기간·거리를 보여 줘요. 보증 조건은{' '}
          {BATTERY_WARRANTY_AS_OF}에 제조사 안내와 출시 자료로 확인했고, 처음 산 사람에게만 주는 조건은 빼고 중고로 산
          사람에게 적용되는 기준을 넣었어요.
        </Bullet>
        <Bullet>
          보증은 처음 등록한 날부터 세는데 차값은 연식만 알아요. 그래서 연식의 한가운데(7월)에 등록한 것으로 보고 남은
          기간을 계산해요. 실제와 반년쯤 다를 수 있어요.
        </Bullet>
        <Bullet>
          남은 거리는 보증 거리에서 입력한 주행거리를 뺀 값이에요. 운전자 정보의 연간 주행거리로 기간과 거리 중 어느
          쪽이 먼저 끝나는지도 따져요.
        </Bullet>
        <Bullet>
          보증을 받을 수 있는 기간이 {BATTERY_WARRANTY_ENDING_YEARS}년보다 짧거나 올해 끝나면 곧 끝남, 기간이나
          거리를 넘겼으면 만료 추정으로 표시해요.
        </Bullet>
        <Bullet>
          확인하지 못한 차는 숫자 없이 안내만 보여 줘요. 같은 차라도 연식이나 구매 조건에 따라 보증이 다를 수 있으니
          보증서로 확인하세요.
        </Bullet>
      </Section>
    </Screen>
  );
}

function Section({ title, tag, children }: { title: string; tag: string; children: ReactNode }) {
  return (
    <Card
      title={title}
      action={
        <AppText variant="caption" weight="semibold" color="textTertiary">
          {tag}
        </AppText>
      }>
      <View style={styles.bullets}>{children}</View>
    </Card>
  );
}

function Bullet({ children }: { children: ReactNode }) {
  return (
    <View style={styles.bullet}>
      <AppText variant="body" color="textTertiary">
        ·
      </AppText>
      <AppText variant="body" color="textSecondary" style={styles.bulletText}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  bullets: {
    gap: spacing.sm,
  },
  bullet: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  bulletText: {
    flex: 1,
  },
});
