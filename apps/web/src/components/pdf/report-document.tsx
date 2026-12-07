/* eslint-disable jsx-a11y/alt-text -- react-pdf's <Image> has no alt prop */
import { Document, Font, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ResultsResponse } from "@/lib/portal-types";
import { SITE } from "@/lib/site";

export type HistoryPoint = {
  termId: string;
  label: string;
  short: string;
  average: number;
  classAverage: number;
  position: number;
  classSize: number;
  attendance: number | null;
};

export type ReportData = { results: ResultsResponse; history: HistoryPoint[] };

// ------------------------------------------------------------------ brand
const C = {
  navy: "#0d2b6b",
  deep: "#081b47",
  soft: "#16397f",
  red: "#e63946",
  redDeep: "#c1121f",
  redWash: "#fdecee",
  blueWash: "#e6edfb",
  cream: "#f4f6fb",
  zebra: "#f7f9fc",
  line: "#e3e8f2",
  ink: "#0d2b6b",
  muted: "#586380",
  subtle: "#6a7591",
  track: "#e2e8f3",
  mint: "#2f6b45",
  mintWash: "#e3f1e6",
  white: "#ffffff",
};

let fontsRegistered = false;
export function registerPdfFonts(origin: string) {
  if (fontsRegistered) return;
  Font.register({
    family: "Hanken",
    fonts: [
      { src: `${origin}/fonts/Hanken-Regular.woff`, fontWeight: 400 },
      { src: `${origin}/fonts/Hanken-Medium.woff`, fontWeight: 500 },
      { src: `${origin}/fonts/Hanken-SemiBold.woff`, fontWeight: 600 },
      { src: `${origin}/fonts/Hanken-Bold.woff`, fontWeight: 700 },
    ],
  });
  Font.register({
    family: "Bricolage",
    fonts: [
      { src: `${origin}/fonts/Bricolage-Bold.woff`, fontWeight: 700 },
      { src: `${origin}/fonts/Bricolage-ExtraBold.woff`, fontWeight: 800 },
    ],
  });
  Font.register({ family: "Instrument", src: `${origin}/fonts/InstrumentSerif-Italic.woff`, fontStyle: "italic" });
  Font.registerHyphenationCallback((word) => [word]);
  fontsRegistered = true;
}

const s = StyleSheet.create({
  page: { fontFamily: "Hanken", fontSize: 9, color: C.ink, backgroundColor: C.white, paddingBottom: 46 },
  // header band (page 1)
  band: { backgroundColor: C.navy, paddingHorizontal: 36, paddingTop: 26, paddingBottom: 22, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bandLeft: { flexDirection: "row", alignItems: "center" },
  logo: { width: 58, height: 58, marginRight: 14 },
  school: { fontFamily: "Bricolage", fontWeight: 800, fontSize: 21, color: C.white, letterSpacing: -0.4 },
  motto: { fontFamily: "Instrument", fontStyle: "italic", fontSize: 13, color: "#ff9aa3", marginTop: 1 },
  address: { fontSize: 7.5, color: "#c5d0ea", marginTop: 4 },
  bandRight: { alignItems: "flex-end" },
  kicker: { fontSize: 7, fontWeight: 700, letterSpacing: 1.6, color: "#ff9aa3", textTransform: "uppercase" },
  term: { fontFamily: "Bricolage", fontWeight: 800, fontSize: 24, color: C.white, letterSpacing: -0.5, marginTop: 2 },
  reportNo: { fontSize: 7.5, color: "#c5d0ea", marginTop: 3 },
  stripe: { height: 4, backgroundColor: C.red },
  body: { paddingHorizontal: 36, paddingTop: 20 },
  // student card
  studentCard: { flexDirection: "row", borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 14, alignItems: "center" },
  avatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: C.navy, borderWidth: 3, borderColor: C.red, alignItems: "center", justifyContent: "center", marginRight: 14 },
  avatarText: { fontFamily: "Bricolage", fontWeight: 800, fontSize: 17, color: C.white },
  studentName: { fontFamily: "Bricolage", fontWeight: 800, fontSize: 19, letterSpacing: -0.4 },
  chipRow: { flexDirection: "row", marginTop: 5 },
  chip: { fontSize: 7.5, fontWeight: 700, paddingHorizontal: 7, paddingVertical: 2.5, borderRadius: 8, marginRight: 5 },
  details: { flexDirection: "row", flexWrap: "wrap", marginLeft: "auto", width: 250 },
  detail: { width: "50%", marginBottom: 6 },
  label: { fontSize: 6.5, fontWeight: 700, color: C.subtle, letterSpacing: 1, textTransform: "uppercase" },
  value: { fontSize: 9.5, fontWeight: 600, marginTop: 1.5 },
  // KPIs
  kpis: { flexDirection: "row", marginTop: 12 },
  kpi: { flex: 1, borderRadius: 10, padding: 11, marginRight: 8, backgroundColor: C.cream },
  kpiLast: { marginRight: 0 },
  kpiLabel: { fontSize: 7.5, color: C.muted },
  kpiValue: { fontFamily: "Bricolage", fontWeight: 800, fontSize: 22, letterSpacing: -0.6, marginTop: 4 },
  kpiUnit: { fontFamily: "Hanken", fontWeight: 500, fontSize: 8, color: C.muted },
  kpiSub: { fontSize: 7, color: C.subtle, marginTop: 3 },
  // table
  sectionTitle: { fontFamily: "Bricolage", fontWeight: 700, fontSize: 12.5, letterSpacing: -0.2, marginTop: 18, marginBottom: 7 },
  sectionAccent: { fontFamily: "Instrument", fontStyle: "italic", fontSize: 14, color: C.redDeep },
  table: { borderWidth: 1, borderColor: C.line, borderRadius: 10, overflow: "hidden" },
  thead: { flexDirection: "row", backgroundColor: C.navy, paddingVertical: 7, paddingHorizontal: 10 },
  th: { fontSize: 6.5, fontWeight: 700, color: C.white, letterSpacing: 0.9, textTransform: "uppercase" },
  tr: { flexDirection: "row", alignItems: "center", paddingVertical: 6.2, paddingHorizontal: 10, borderTopWidth: 1, borderTopColor: C.line },
  td: { fontSize: 8.5 },
  colSubject: { width: "20%" },
  colCa: { width: "7%" },
  colExam: { width: "8%" },
  colTotal: { width: "22%", flexDirection: "row", alignItems: "center" },
  colGrade: { width: "8%" },
  colAvg: { width: "8%" },
  colRemark: { width: "21%" },
  colInit: { width: "6%", textAlign: "right" },
  bar: { height: 4, borderRadius: 2, backgroundColor: C.track, flex: 1, marginLeft: 6, marginRight: 8 },
  gradeChip: { width: 16, height: 16, borderRadius: 4, alignItems: "center", justifyContent: "center" },
  gradeText: { fontSize: 7.5, fontWeight: 700 },
  totalsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: C.redWash, paddingVertical: 8, paddingHorizontal: 12 },
  // footer
  footer: { position: "absolute", bottom: 18, left: 36, right: 36, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: C.line, paddingTop: 7 },
  footerText: { fontSize: 6.5, color: C.subtle },
  // page 2 header
  miniBand: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 36, paddingTop: 20, paddingBottom: 10, borderBottomWidth: 3, borderBottomColor: C.navy },
  miniLogo: { width: 30, height: 30, marginRight: 9 },
  miniSchool: { fontFamily: "Bricolage", fontWeight: 800, fontSize: 12 },
  miniSub: { fontSize: 7.5, color: C.muted },
  card: { borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 11 },
  // comments
  commentLabel: { fontSize: 6.5, fontWeight: 700, letterSpacing: 1.1, color: C.redDeep, textTransform: "uppercase" },
  commentText: { fontSize: 9, lineHeight: 1.45, marginTop: 5 },
  signature: { fontFamily: "Instrument", fontStyle: "italic", fontSize: 17, marginTop: 8, borderBottomWidth: 1, borderBottomColor: C.navy, paddingBottom: 1, alignSelf: "flex-start", paddingRight: 24 },
});

const gradeStyle: Record<string, { bg: string; fg: string; border?: string }> = {
  A: { bg: C.navy, fg: C.white },
  B: { bg: C.red, fg: C.white },
  C: { bg: C.blueWash, fg: C.redDeep },
  D: { bg: C.white, fg: C.navy, border: C.line },
  E: { bg: C.white, fg: C.navy, border: C.line },
  U: { bg: C.white, fg: C.redDeep, border: C.red },
};
const barColor = (total: number, best: boolean) => (best ? C.red : total >= 65 ? C.navy : total >= 50 ? "#7d93c4" : C.redDeep);

const ordinal = (n: number) => {
  const sfx = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return sfx[(v - 20) % 10] ?? sfx[v] ?? sfx[0];
};
const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const signature = (by: string) => {
  const parts = by.replace(/^(Mrs?\.?|Mr\.?|Ms\.?)\s+/, "").split(" ");
  return `${parts[0]?.[0]}. ${parts[parts.length - 1]}`;
};
const fmt = (d: string | Date, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) => new Date(d).toLocaleDateString("en-GB", o);

function Grade({ g }: { g: string }) {
  const st = gradeStyle[g] ?? gradeStyle.D!;
  return (
    <View style={[s.gradeChip, { backgroundColor: st.bg }, st.border ? { borderWidth: 1, borderColor: st.border } : {}]}>
      <Text style={[s.gradeText, { color: st.fg }]}>{g}</Text>
    </View>
  );
}

function Footer({ data, generated }: { data: ResultsResponse; generated: string }) {
  return (
    <View style={s.footer} fixed>
      <Text style={s.footerText}>
        {SITE.name} · {SITE.motto} · {data.student.name} · {data.term.label}
      </Text>
      <Text style={s.footerText} render={({ pageNumber, totalPages }) => `Generated ${generated} · Page ${pageNumber} of ${totalPages}`} />
    </View>
  );
}

// ------------------------------------------------------------------ page 1
function PageOne({ data, logo, generated }: { data: ResultsResponse; logo: string; generated: string }) {
  const sm = data.summary;
  const best = sm.bestSubject.name;
  const failed = data.results.filter((r) => r.total < 50).length;
  return (
    <Page size="A4" style={s.page}>
      <View style={s.band}>
        <View style={s.bandLeft}>
          <Image src={logo} style={s.logo} />
          <View>
            <Text style={s.school}>{SITE.name}</Text>
            <Text style={s.motto}>{SITE.motto}</Text>
            <Text style={s.address}>
              {SITE.address}
              {SITE.phone ? `  ·  ${SITE.phone}` : ""}
            </Text>
          </View>
        </View>
        <View style={s.bandRight}>
          <Text style={s.kicker}>End of term report</Text>
          <Text style={s.term}>{data.term.label}</Text>
          <Text style={s.reportNo}>Report no. {data.reportNo}</Text>
        </View>
      </View>
      <View style={s.stripe} />

      <View style={s.body}>
        <View style={s.studentCard}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{initials(data.student.name)}</Text>
          </View>
          <View>
            <Text style={s.label}>Student</Text>
            <Text style={s.studentName}>{data.student.name}</Text>
            <View style={s.chipRow}>
              <Text style={[s.chip, { backgroundColor: C.navy, color: C.white }]}>{data.student.formLabel}</Text>
              <Text style={[s.chip, { backgroundColor: C.blueWash, color: C.navy }]}>Class {data.student.className}</Text>
            </View>
          </View>
          <View style={s.details}>
            {[
              ["Admission no.", data.student.admissionNo],
              ["Class teacher", data.student.classTeacher],
              ["Days present", sm.daysPresent !== null ? `${sm.daysPresent} of ${sm.schoolDays} (${sm.attendance}%)` : "-"],
              ["Date issued", data.comments ? fmt(data.comments.issuedOn) : "-"],
            ].map(([k, v]) => (
              <View key={k} style={s.detail}>
                <Text style={s.label}>{k}</Text>
                <Text style={s.value}>{v}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={s.kpis}>
          <View style={[s.kpi, { backgroundColor: C.navy }]}>
            <Text style={[s.kpiLabel, { color: "#c5d0ea" }]}>Overall average</Text>
            <Text style={[s.kpiValue, { color: C.white }]}>
              {sm.average}
              <Text style={[s.kpiUnit, { color: "#c5d0ea" }]}> %</Text>
            </Text>
            <Text style={[s.kpiSub, { color: "#ff9aa3" }]}>
              {sm.change === null ? "First term on record" : `${sm.change >= 0 ? "Up" : "Down"} ${Math.abs(sm.change)} from last term`}
            </Text>
          </View>
          <View style={s.kpi}>
            <Text style={s.kpiLabel}>Position in class</Text>
            <Text style={s.kpiValue}>
              {sm.position}
              <Text style={s.kpiUnit}>
                {ordinal(sm.position)} of {sm.classSize}
              </Text>
            </Text>
            <Text style={s.kpiSub}>Class {data.student.className}</Text>
          </View>
          <View style={s.kpi}>
            <Text style={s.kpiLabel}>Total marks</Text>
            <Text style={s.kpiValue}>
              {sm.totalMarks}
              <Text style={s.kpiUnit}> / {sm.maxMarks}</Text>
            </Text>
            <Text style={s.kpiSub}>{sm.subjects} subjects</Text>
          </View>
          <View style={[s.kpi, s.kpiLast, { backgroundColor: C.redWash }]}>
            <Text style={s.kpiLabel}>Best subject</Text>
            <Text style={[s.kpiValue, { color: C.redDeep }]}>{sm.bestSubject.total}</Text>
            <Text style={s.kpiSub}>{sm.bestSubject.name}</Text>
          </View>
        </View>

        <Text style={s.sectionTitle}>
          Subject results <Text style={s.sectionAccent}>this term</Text>
        </Text>
        <View style={s.table}>
          <View style={s.thead}>
            <Text style={[s.th, s.colSubject]}>Subject</Text>
            <Text style={[s.th, s.colCa]}>CA /30</Text>
            <Text style={[s.th, s.colExam]}>Exam /70</Text>
            <Text style={[s.th, s.colTotal]}>Total /100</Text>
            <Text style={[s.th, s.colGrade]}>Grade</Text>
            <Text style={[s.th, s.colAvg]}>Class avg</Text>
            <Text style={[s.th, s.colRemark]}>Teacher&apos;s remark</Text>
            <Text style={[s.th, s.colInit]}>Init.</Text>
          </View>
          {data.results.map((r, i) => {
            const isBest = r.subject === best;
            return (
              <View key={r.subject} style={[s.tr, { backgroundColor: isBest ? C.redWash : i % 2 ? C.zebra : C.white }]} wrap={false}>
                <Text style={[s.td, s.colSubject, { fontWeight: 600 }]}>{r.subject}</Text>
                <Text style={[s.td, s.colCa, { color: C.muted }]}>{r.ca}</Text>
                <Text style={[s.td, s.colExam, { color: C.muted }]}>{r.exam}</Text>
                <View style={s.colTotal}>
                  <Text style={{ fontFamily: "Bricolage", fontWeight: 800, fontSize: 10.5, width: 18, color: isBest ? C.redDeep : C.ink }}>{r.total}</Text>
                  <View style={s.bar}>
                    <View style={{ width: `${r.total}%`, height: 4, borderRadius: 2, backgroundColor: barColor(r.total, isBest) }} />
                  </View>
                </View>
                <View style={s.colGrade}>
                  <Grade g={r.grade} />
                </View>
                <Text style={[s.td, s.colAvg, { color: C.subtle }]}>{r.classAverage}</Text>
                <Text style={[s.td, s.colRemark, { fontSize: 8, color: C.muted }]}>{r.teacherRemark}</Text>
                <Text style={[s.td, s.colInit, { fontSize: 7.5, color: C.subtle }]}>{r.initials}</Text>
              </View>
            );
          })}
          <View style={s.totalsRow}>
            <Text style={{ fontWeight: 700, fontSize: 9 }}>
              {sm.subjects} subjects · {failed === 0 ? "all passed" : `${failed} below 50`}
            </Text>
            <Text style={{ fontSize: 9 }}>
              Total <Text style={{ fontFamily: "Bricolage", fontWeight: 800, fontSize: 11 }}>{sm.totalMarks} / {sm.maxMarks}</Text>
              {"    "}Average <Text style={{ fontFamily: "Bricolage", fontWeight: 800, fontSize: 11, color: C.redDeep }}>{sm.average}%</Text>
            </Text>
          </View>
        </View>
      </View>
      <Footer data={data} generated={generated} />
    </Page>
  );
}

// ------------------------------------------------------------------ page 2
function PageTwo({ data, history, logo, generated }: { data: ResultsResponse; history: HistoryPoint[]; logo: string; generated: string }) {
  const sorted = [...data.results].sort((a, b) => b.total - a.total);
  const strengths = sorted.slice(0, 3);
  const focus = [...sorted].reverse().slice(0, 2);
  const maxAvg = 100;
  return (
    <Page size="A4" style={s.page}>
      <View style={s.miniBand}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Image src={logo} style={s.miniLogo} />
          <View>
            <Text style={s.miniSchool}>{SITE.name}</Text>
            <Text style={s.miniSub}>
              {data.student.name} · {data.student.formLabel} · {data.term.label}
            </Text>
          </View>
        </View>
        <Text style={[s.kicker, { color: C.redDeep }]}>Progress & comments</Text>
      </View>

      <View style={s.body}>
        {/* Subject vs class */}
        <Text style={[s.sectionTitle, { marginTop: 0 }]}>
          {data.student.firstName} <Text style={s.sectionAccent}>against the class</Text>
        </Text>
        <View style={s.card}>
          {data.results.map((r) => (
            <View key={r.subject} style={{ flexDirection: "row", alignItems: "center", marginBottom: 4.5 }} wrap={false}>
              <Text style={{ width: 92, fontSize: 8, fontWeight: 600 }}>{r.subject}</Text>
              <View style={{ flex: 1, height: 9, backgroundColor: C.track, borderRadius: 4.5, position: "relative" }}>
                <View style={{ width: `${r.total}%`, height: 9, borderRadius: 4.5, backgroundColor: r.total >= r.classAverage ? C.navy : C.red }} />
                <View style={{ position: "absolute", left: `${r.classAverage}%`, top: -2.5, width: 2, height: 14, backgroundColor: C.deep, borderRadius: 1 }} />
              </View>
              <Text style={{ width: 54, textAlign: "right", fontSize: 8 }}>
                <Text style={{ fontFamily: "Bricolage", fontWeight: 800, fontSize: 9.5 }}>{r.total}</Text>
                <Text style={{ color: C.subtle }}> / {r.classAverage}</Text>
              </Text>
            </View>
          ))}
          <View style={{ flexDirection: "row", marginTop: 4 }}>
            {[
              [C.navy, "At or above class average"],
              [C.red, "Below class average"],
              [C.deep, "Class average marker"],
            ].map(([c, l]) => (
              <View key={l} style={{ flexDirection: "row", alignItems: "center", marginRight: 14 }}>
                <View style={{ width: l.startsWith("Class") ? 2 : 9, height: 9, borderRadius: 2, backgroundColor: c, marginRight: 4 }} />
                <Text style={{ fontSize: 7, color: C.muted }}>{l}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Trend + highlights */}
        <View style={{ flexDirection: "row", marginTop: 10 }}>
          <View style={[s.card, { flex: 1.15, marginRight: 10 }]}>
            <Text style={s.commentLabel}>Average across the year</Text>
            <View style={{ flexDirection: "row", alignItems: "flex-end", height: 96, marginTop: 8, borderBottomWidth: 1, borderBottomColor: C.line }}>
              {history.map((h) => {
                const current = h.termId === data.term.id;
                return (
                  <View key={h.termId} style={{ flex: 1, alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
                    <Text style={{ fontFamily: "Bricolage", fontWeight: 800, fontSize: 10, color: current ? C.redDeep : C.ink, marginBottom: 3 }}>{h.average}</Text>
                    <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
                      <View style={{ width: 22, height: (h.average / maxAvg) * 64, backgroundColor: current ? C.red : C.navy, borderTopLeftRadius: 5, borderTopRightRadius: 5 }} />
                      <View style={{ width: 8, height: (h.classAverage / maxAvg) * 64, backgroundColor: C.track, borderTopLeftRadius: 3, borderTopRightRadius: 3, marginLeft: 3 }} />
                    </View>
                  </View>
                );
              })}
            </View>
            <View style={{ flexDirection: "row", marginTop: 5 }}>
              {history.map((h) => (
                <View key={h.termId} style={{ flex: 1, alignItems: "center" }}>
                  <Text style={{ fontSize: 7.5, fontWeight: 700 }}>{h.short}</Text>
                  <Text style={{ fontSize: 6.8, color: C.subtle, marginTop: 1 }}>
                    {h.position}
                    {ordinal(h.position)} of {h.classSize}
                  </Text>
                </View>
              ))}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 7 }}>
              <View style={{ width: 8, height: 8, backgroundColor: C.navy, borderRadius: 2, marginRight: 4 }} />
              <Text style={{ fontSize: 7, color: C.muted, marginRight: 10 }}>{data.student.firstName}</Text>
              <View style={{ width: 8, height: 8, backgroundColor: C.track, borderRadius: 2, marginRight: 4 }} />
              <Text style={{ fontSize: 7, color: C.muted }}>Class average</Text>
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <View style={[s.card, { backgroundColor: C.navy, borderColor: C.navy }]}>
              <Text style={[s.commentLabel, { color: "#ff9aa3" }]}>Strongest subjects</Text>
              {strengths.map((r) => (
                <View key={r.subject} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 6 }}>
                  <Text style={{ color: C.white, fontSize: 9, fontWeight: 600 }}>{r.subject}</Text>
                  <Text style={{ color: C.white, fontFamily: "Bricolage", fontWeight: 800, fontSize: 10 }}>{r.total}</Text>
                </View>
              ))}
            </View>
            <View style={[s.card, { marginTop: 10, backgroundColor: C.redWash, borderColor: C.redWash }]}>
              <Text style={s.commentLabel}>Where to focus next</Text>
              {focus.map((r) => (
                <View key={r.subject} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 6 }}>
                  <Text style={{ fontSize: 9, fontWeight: 600 }}>{r.subject}</Text>
                  <Text style={{ fontSize: 8, color: C.muted }}>
                    {r.total} · class {r.classAverage}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Comments */}
        {data.comments && (
          <View style={{ flexDirection: "row", marginTop: 10 }} wrap={false}>
            <View style={[s.card, { flex: 1, marginRight: 10 }]}>
              <Text style={s.commentLabel}>Class teacher&apos;s comment</Text>
              <Text style={s.commentText}>{data.comments.classTeacher.text}</Text>
              <Text style={s.signature}>{signature(data.comments.classTeacher.by)}</Text>
              <Text style={{ fontSize: 7, color: C.subtle, marginTop: 3 }}>{data.comments.classTeacher.by}</Text>
            </View>
            <View style={[s.card, { flex: 1, position: "relative" }]}>
              <Text style={s.commentLabel}>Head&apos;s comment</Text>
              <Text style={[s.commentText, { paddingRight: 52 }]}>{data.comments.head.text}</Text>
              <Text style={s.signature}>{signature(data.comments.head.by)}</Text>
              <Text style={{ fontSize: 7, color: C.subtle, marginTop: 3 }}>{data.comments.head.by}</Text>
              <View
                style={{
                  position: "absolute",
                  top: 12,
                  right: 12,
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  borderWidth: 1.5,
                  borderStyle: "dashed",
                  borderColor: C.red,
                  alignItems: "center",
                  justifyContent: "center",
                  transform: "rotate(-14deg)",
                }}
              >
                <Text style={{ fontSize: 5.5, fontWeight: 700, color: C.redDeep, letterSpacing: 0.8, textAlign: "center" }}>
                  {SITE.shortName}
                  {"\n"}OFFICIAL{"\n"}
                  {data.term.year}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Grading key + next term */}
        <View style={{ flexDirection: "row", marginTop: 10 }} wrap={false}>
          <View style={[s.card, { flex: 1.4, marginRight: 10 }]}>
            <Text style={s.commentLabel}>Grading key</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 7 }}>
              {data.gradingKey.map((g) => (
                <View key={g.grade} style={{ width: "33.3%", flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
                  <Grade g={g.grade} />
                  <Text style={{ fontSize: 7.5, marginLeft: 5 }}>
                    {g.label} <Text style={{ color: C.subtle }}>{g.min}–{g.max}</Text>
                  </Text>
                </View>
              ))}
            </View>
            <Text style={{ fontSize: 7, color: C.subtle, marginTop: 2 }}>Each subject: continuous assessment out of 30 + end-of-term exam out of 70.</Text>
          </View>
          <View style={[s.card, { flex: 1, backgroundColor: C.navy, borderColor: C.navy }]}>
            <Text style={[s.commentLabel, { color: "#ff9aa3" }]}>Next term</Text>
            <Text style={{ fontFamily: "Bricolage", fontWeight: 800, fontSize: 13, color: C.white, marginTop: 6, lineHeight: 1.2 }}>
              {data.nextTerm.label} begins {fmt(data.nextTerm.startsOn, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </Text>
            <Text style={{ fontSize: 7.5, color: "#c5d0ea", marginTop: 5 }}>{data.nextTerm.note}</Text>
          </View>
        </View>
        <Text style={{ fontSize: 7, color: C.subtle, marginTop: 10, textAlign: "center" }}>
          Official results are also available on the {SITE.name} results portal.
        </Text>
      </View>
      <Footer data={data} generated={generated} />
    </Page>
  );
}

export function ReportDocument({ reports, logo }: { reports: ReportData[]; logo: string }) {
  const generated = fmt(new Date(), { day: "numeric", month: "short", year: "numeric" });
  const first = reports[0]?.results;
  return (
    <Document
      title={reports.length === 1 && first ? `${first.student.name} · ${first.term.label} report` : `${SITE.name} report cards`}
      author={SITE.name}
      subject="End of term report"
      creator={`${SITE.name} results portal`}
      producer={SITE.name}
    >
      {reports.flatMap(({ results, history }) => [
        <PageOne key={`${results.student.id}-1`} data={results} logo={logo} generated={generated} />,
        <PageTwo key={`${results.student.id}-2`} data={results} history={history} logo={logo} generated={generated} />,
      ])}
    </Document>
  );
}
