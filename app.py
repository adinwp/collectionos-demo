import numpy as np
import pandas as pd
import streamlit as st
import altair as alt

st.set_page_config(page_title="CollectionOS Demo", page_icon="📊", layout="wide")

st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
    :root { --ink:#172033; --muted:#667085; --line:#e7ebf3; --brand:#3157d5; --bg:#f6f8fc; }
    .stApp { background:var(--bg); color:var(--ink); font-family:'DM Sans', sans-serif; }
    [data-testid="stHeader"] { background:transparent; }
    [data-testid="stSidebar"] { background:#101a33; border-right:0; }
    [data-testid="stSidebar"] * { color:#eaf0ff !important; }
    [data-testid="stSidebar"] [data-baseweb="select"] { background:#1b294b; border:1px solid #314572; border-radius:10px; }
    [data-testid="stSidebar"] hr { border-color:#2b3c62; }
    [data-testid="stSidebarCollapsedControl"] { z-index:1000; }
    [data-testid="stSidebarCollapsedControl"] button { background:#3157d5 !important; border:0 !important; border-radius:10px !important; color:white !important; opacity:1 !important; box-shadow:0 6px 16px rgba(49,87,213,.22); }
    [data-testid="stSidebarCollapsedControl"] button svg { fill:white !important; stroke:white !important; color:white !important; opacity:1 !important; }
    button[aria-label="Expand sidebar"] { background:#3157d5 !important; border:0 !important; border-radius:10px !important; color:white !important; opacity:1 !important; box-shadow:0 6px 16px rgba(49,87,213,.22); }
    button[aria-label="Expand sidebar"] svg { fill:white !important; stroke:white !important; color:white !important; opacity:1 !important; }
    .block-container { max-width:1440px; padding:2rem 3rem 4rem; }
    .brandbar { display:flex; align-items:center; justify-content:space-between; margin-bottom:1.75rem; }
    .brand { display:flex; align-items:center; gap:12px; }
    .brandmark { width:42px; height:42px; display:grid; place-items:center; border-radius:13px; color:white; font-size:22px; background:linear-gradient(135deg,#3157d5,#6d5eea); box-shadow:0 8px 20px rgba(49,87,213,.22); }
    .brandname { font-size:24px; font-weight:700; letter-spacing:-.6px; color:var(--ink); }
    .brandtag { font-size:12px; color:var(--muted); margin-top:2px; }
    .pill { background:#eaf0ff; color:#3157d5; padding:8px 12px; border-radius:999px; font-size:12px; font-weight:600; }
    .hero { background:linear-gradient(110deg,#172b61 0%,#3157d5 58%,#6573e8 100%); color:white; border-radius:20px; padding:26px 30px; margin-bottom:22px; box-shadow:0 14px 35px rgba(36,62,145,.18); }
    .hero h1 { color:white; font-size:29px; margin:0 0 7px; letter-spacing:-.7px; }
    .hero p { color:#dbe4ff; margin:0; font-size:14px; }
    .hero-note { margin-top:17px; color:#dbe4ff; font-size:12px; display:flex; gap:8px; align-items:center; }
    .kpi-card { background:white; border:1px solid var(--line); border-radius:16px; padding:17px 18px; min-height:104px; box-shadow:0 5px 16px rgba(31,45,74,.045); }
    .kpi-label { color:var(--muted); font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:.55px; }
    .kpi-value { color:var(--ink); font-size:25px; font-weight:700; margin-top:10px; letter-spacing:-.7px; }
    .kpi-sub { color:#98a2b3; font-size:11px; margin-top:5px; }
    .section-title { color:var(--ink); font-size:17px; font-weight:700; margin:4px 0 10px; }
    div[data-testid="stTabs"] [data-baseweb="tab-list"] { gap:4px; }
    div[data-testid="stTabs"] button,
    div[data-testid="stTabs"] button p,
    div[data-testid="stTabs"] button span,
    div[data-testid="stTabs"] button div,
    div[data-testid="stTabs"] [data-baseweb="tab"],
    div[data-testid="stTabs"] [role="tab"] { font-weight:600 !important; color:#475467 !important; opacity:1 !important; }
    div[data-testid="stTabs"] button:hover,
    div[data-testid="stTabs"] button:hover p,
    div[data-testid="stTabs"] [data-baseweb="tab"]:hover { color:#3157d5 !important; }
    div[data-testid="stTabs"] button[aria-selected="true"],
    div[data-testid="stTabs"] button[aria-selected="true"] p,
    div[data-testid="stTabs"] [aria-selected="true"] { color:#3157d5 !important; }
    div[data-testid="stDataFrame"] { border:1px solid var(--line); border-radius:12px; overflow:hidden; }
    .stDownloadButton button { border-radius:10px; border:1px solid #cbd5ff; color:#3157d5; background:#f7f8ff; font-weight:600; }
    footer { visibility:hidden; }
</style>
""", unsafe_allow_html=True)

CLIENTS = ["Arunika Finance", "DanaPrima", "Lentera Kredit", "Nusantara Modal"]
BUCKETS = ["1-30", "31-90", "91-180", ">180", "Write Off"]
PORTFOLIO_COLUMNS = {"account_id", "client_name", "outstanding", "bucket", "collector"}
PAYMENT_COLUMNS = {"account_id", "ptp_amount", "paid_amount", "status"}


@st.cache_data
def make_demo_data(seed=42):
    rng = np.random.default_rng(seed)
    n = 420
    account_ids = [f"DEMO-{i:05d}" for i in range(1, n + 1)]
    clients = rng.choice(CLIENTS, n)
    buckets = rng.choice(BUCKETS, n, p=[0.25, 0.28, 0.22, 0.18, 0.07])
    staff = [f"FC-{i:02d}" for i in range(1, 16)]
    portfolio = pd.DataFrame({
        "account_id": account_ids,
        "client_name": clients,
        "outstanding": rng.integers(500_000, 28_000_000, n).astype(float),
        "bucket": buckets,
        "collector": rng.choice(staff, n),
    })

    actions = rng.choice(["Call", "Visit", "WA", "Email"], n * 2, p=[.32, .28, .30, .10])
    trail = pd.DataFrame({
        "account_id": rng.choice(account_ids, n * 2),
        "collector": rng.choice(staff, n * 2),
        "action_mode": actions,
        "contacted": rng.choice([True, False], n * 2, p=[.38, .62]),
        "action_date": pd.Timestamp("2026-11-01") + pd.to_timedelta(rng.integers(0, 30, n * 2), unit="D"),
        "ptp_amount": rng.choice([0, 0, 0, 250_000, 500_000, 1_000_000], n * 2),
    })
    trail["ptp_date"] = trail["action_date"] + pd.to_timedelta(rng.integers(1, 15, len(trail)), unit="D")
    ptp = trail[trail["ptp_amount"] > 0].copy().reset_index(drop=True)
    ptp["ptp_id"] = [f"PTP-{i:05d}" for i in range(1, len(ptp) + 1)]
    ptp["status"] = rng.choice(["Paid", "Broken Promise", "Open"], len(ptp), p=[.55, .20, .25])
    ptp["paid_amount"] = np.where(ptp["status"] == "Paid", ptp["ptp_amount"] * rng.choice([.8, 1, 1], len(ptp)), 0)
    ptp["paid_date"] = np.where(ptp["status"] == "Paid", ptp["ptp_date"].dt.strftime("%Y-%m-%d"), "")
    return portfolio, trail, ptp


portfolio, trail, payments = make_demo_data()


def read_csv_upload(uploaded_file, required_columns, label):
    if uploaded_file is None:
        return None, None
    try:
        frame = pd.read_csv(uploaded_file)
    except Exception as exc:
        return None, f"{label} tidak bisa dibaca: {exc}"
    missing = sorted(required_columns - set(frame.columns))
    if missing:
        return None, f"{label} kurang kolom: {', '.join(missing)}"
    return frame, None


def normalize_uploaded_data(uploaded_portfolio, uploaded_payment):
    uploaded_portfolio, portfolio_error = read_csv_upload(uploaded_portfolio, PORTFOLIO_COLUMNS, "Portfolio CSV")
    uploaded_payment, payment_error = read_csv_upload(uploaded_payment, PAYMENT_COLUMNS, "Payment CSV")
    errors = [error for error in [portfolio_error, payment_error] if error]
    if errors:
        return None, None, None, errors
    if uploaded_portfolio is None:
        return None, None, None, ["Upload portfolio CSV untuk memulai analisis."]

    uploaded_portfolio = uploaded_portfolio.copy()
    uploaded_portfolio["outstanding"] = pd.to_numeric(uploaded_portfolio["outstanding"], errors="coerce")
    uploaded_portfolio = uploaded_portfolio.dropna(subset=["account_id", "outstanding"])
    if uploaded_payment is None:
        uploaded_payment = pd.DataFrame(columns=["account_id", "ptp_amount", "paid_amount", "status", "collector"])
    uploaded_payment = uploaded_payment.copy()
    for column in ["ptp_amount", "paid_amount"]:
        uploaded_payment[column] = pd.to_numeric(uploaded_payment[column], errors="coerce").fillna(0)
    if "collector" not in uploaded_payment:
        uploaded_payment["collector"] = uploaded_payment["account_id"].map(
            uploaded_portfolio.set_index("account_id")["collector"]
        ).fillna("Unassigned")
    uploaded_payment = uploaded_payment[uploaded_payment["account_id"].isin(uploaded_portfolio["account_id"])]
    uploaded_trail = pd.DataFrame(columns=["account_id", "collector", "action_mode", "contacted"])
    return uploaded_portfolio, uploaded_trail, uploaded_payment, []


demo_pill = "● DEMO MODE · PRIVACY-FIRST"

st.markdown(f"""
<div class="brandbar">
  <div class="brand"><div class="brandmark">↗</div><div><div class="brandname">CollectionOS</div><div class="brandtag">Performance intelligence for collection teams</div></div></div>
  <div class="pill">{demo_pill}</div>
</div>
<div class="hero">
  <h1>Collection performance, made clear.</h1>
  <p>Monitor portfolio health, collector activity, promise-to-pay, and payment reconciliation in one calm workspace.</p>
  <div class="hero-note">✦ Built for supervisors, collection agencies, and operations teams</div>
</div>
""", unsafe_allow_html=True)

with st.sidebar:
    st.markdown("### Control center")
    st.caption("Explore the portfolio safely")
    data_mode = st.radio("Data mode", ["Synthetic demo", "Try with your CSV"], horizontal=False)
    if data_mode == "Try with your CSV":
        st.info("File hanya diproses di session ini dan tidak disimpan oleh demo.")
        portfolio_upload = st.file_uploader("Portfolio CSV", type="csv", key="portfolio_upload")
        payment_upload = st.file_uploader("Payment CSV (optional)", type="csv", key="payment_upload")
        uploaded_portfolio, uploaded_trail, uploaded_payments, upload_errors = normalize_uploaded_data(
            portfolio_upload, payment_upload
        )
        if upload_errors:
            for error in upload_errors:
                st.error(error)
        elif uploaded_portfolio is not None:
            portfolio, trail, payments = uploaded_portfolio, uploaded_trail, uploaded_payments
            st.success(f"{len(portfolio):,} account siap dianalisis")
    available_clients = sorted(portfolio["client_name"].dropna().unique().tolist())
    available_buckets = [bucket for bucket in BUCKETS if bucket in set(portfolio["bucket"].dropna())]
    selected_clients = st.multiselect("Client", available_clients, default=available_clients)
    selected_bucket = st.multiselect("Bucket", available_buckets, default=available_buckets)
    st.divider()
    if data_mode == "Synthetic demo":
        st.caption("Data dibuat otomatis dan tidak berasal dari institusi nyata.")
    else:
        st.caption("Privacy-first preview · no persistent storage")

filtered = portfolio[portfolio["client_name"].isin(selected_clients) & portfolio["bucket"].isin(selected_bucket)].copy()
filtered_accounts = set(filtered["account_id"])
filtered_trail = trail[trail["account_id"].isin(filtered_accounts)]
filtered_payments = payments[payments["account_id"].isin(filtered_accounts)]

contact_rate = filtered_trail["contacted"].mean() if len(filtered_trail) else 0
ptp_total = filtered_payments["ptp_amount"].sum()
paid_total = filtered_payments["paid_amount"].sum()
kept_rate = (filtered_payments["status"] == "Paid").mean() if len(filtered_payments) else 0

def kpi_card(label, value, sub):
    return f'<div class="kpi-card"><div class="kpi-label">{label}</div><div class="kpi-value">{value}</div><div class="kpi-sub">{sub}</div></div>'


def light_bar_chart(data, x, y, color=None, sort=None, y_format=None):
    chart = alt.Chart(data.reset_index()).mark_bar(cornerRadiusTopLeft=5, cornerRadiusTopRight=5).encode(
        x=alt.X(x, sort=sort, axis=alt.Axis(labelAngle=0, labelColor="#667085", title=None, domainColor="#dfe4ee", tickColor="#dfe4ee")),
        y=alt.Y(y, axis=alt.Axis(format=y_format or ".2s", labelColor="#667085", title=None, gridColor="#edf0f5", domain=False)),
        tooltip=[alt.Tooltip(x, title=x.replace("_", " ").title()), alt.Tooltip(y, format=",.0f", title=y.replace("_", " ").title())],
        color=alt.Color(color, scale=alt.Scale(range=["#3157d5", "#8bbcf2"])) if color else alt.value("#3157d5"),
    ).properties(height=280, background="white").configure_view(stroke=None).configure_legend(
        title=None, labelColor="#667085", orient="bottom"
    )
    return chart

kpi = st.columns(6, gap="small")
kpi[0].markdown(kpi_card("Accounts", f"{len(filtered):,}", "active portfolio"), unsafe_allow_html=True)
kpi[1].markdown(kpi_card("Outstanding", f"Rp {filtered['outstanding'].sum()/1e6:,.1f}M", "filtered exposure"), unsafe_allow_html=True)
kpi[2].markdown(kpi_card("Activities", f"{len(filtered_trail):,}", "calls · visits · WA · email"), unsafe_allow_html=True)
kpi[3].markdown(kpi_card("Contact rate", f"{contact_rate:.1%}", "successful contact"), unsafe_allow_html=True)
kpi[4].markdown(kpi_card("Total PTP", f"Rp {ptp_total/1e6:,.1f}M", "promise to pay"), unsafe_allow_html=True)
kpi[5].markdown(kpi_card("Kept rate", f"{kept_rate:.1%}", "PTP paid as promised"), unsafe_allow_html=True)

tab1, tab2, tab3, tab4 = st.tabs(["Overview", "Collector Performance", "Reconciliation", "Data Preview"])

with tab1:
    left, right = st.columns(2)
    with left:
        st.markdown('<div class="section-title">PTP vs Paid by Client</div>', unsafe_allow_html=True)
        by_client = filtered_payments.merge(filtered[["account_id", "client_name"]], on="account_id", how="left").groupby("client_name")[["ptp_amount", "paid_amount"]].sum()
        by_client_long = by_client.reset_index().melt("client_name", var_name="series", value_name="value")
        st.altair_chart(light_bar_chart(by_client_long.set_index("client_name"), "client_name", "value", "series"), width="stretch")
    with right:
        st.markdown('<div class="section-title">Outstanding by Aging Bucket</div>', unsafe_allow_html=True)
        aging = filtered.groupby("bucket")["outstanding"].sum().reindex(BUCKETS).fillna(0)
        aging_chart = aging.rename("outstanding").reset_index()
        st.altair_chart(light_bar_chart(aging_chart.set_index("bucket"), "bucket", "outstanding", sort=BUCKETS), width="stretch")

with tab2:
    st.markdown('<div class="section-title">Collector Performance</div>', unsafe_allow_html=True)
    perf = filtered_trail.groupby("collector").agg(
        activities=("account_id", "size"),
        contacted=("contacted", "sum"),
    )
    paid_by_collector = filtered_payments.groupby("collector")["paid_amount"].sum()
    perf["contact_rate"] = perf["contacted"] / perf["activities"]
    perf["paid_amount"] = paid_by_collector.reindex(perf.index).fillna(0)
    st.dataframe(perf.sort_values("paid_amount", ascending=False), width="stretch")

with tab3:
    st.markdown('<div class="section-title">PTP vs Payment Reconciliation</div>', unsafe_allow_html=True)
    recon = filtered_payments[["ptp_id", "account_id", "collector", "ptp_amount", "paid_amount", "status"]].copy()
    recon["variance"] = recon["ptp_amount"] - recon["paid_amount"]
    recon["reconciliation_status"] = np.select(
        [recon["status"].eq("Paid") & recon["variance"].eq(0), recon["status"].eq("Paid"), recon["status"].eq("Broken Promise")],
        ["Matched", "Amount Mismatch", "Broken Promise"],
        default="Open",
    )
    summary = recon["reconciliation_status"].value_counts()
    cols = st.columns(len(summary))
    for col, (label, value) in zip(cols, summary.items()):
        col.markdown(kpi_card(label, f"{int(value):,}", "records"), unsafe_allow_html=True)
    st.dataframe(recon.sort_values("variance", ascending=False), width="stretch")
    st.download_button(
        "Download reconciliation report",
        recon.to_csv(index=False),
        "collectionos_reconciliation_report.csv",
        "text/csv",
        key="download_reconciliation",
    )

with tab4:
    st.markdown('<div class="section-title">Synthetic Data Preview</div>', unsafe_allow_html=True)
    st.caption("A safe sample of the generated portfolio. No customer or institution data is used.")
    st.dataframe(filtered.head(50), width="stretch")
    st.download_button("Download demo portfolio CSV", filtered.to_csv(index=False), "collectionos_demo_portfolio.csv", "text/csv")
