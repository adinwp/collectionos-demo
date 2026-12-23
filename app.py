import numpy as np
import pandas as pd
import streamlit as st

st.set_page_config(page_title="CollectionOS Demo", page_icon="📊", layout="wide")

CLIENTS = ["Arunika Finance", "DanaPrima", "Lentera Kredit", "Nusantara Modal"]
BUCKETS = ["1-30", "31-90", "91-180", ">180", "Write Off"]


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

st.title("📊 CollectionOS Demo")
st.caption("Collection performance, PTP monitoring, and reconciliation — synthetic data only")
st.warning("Demo environment: jangan upload data nasabah, credential, atau data client asli.")

with st.sidebar:
    st.header("Demo Filters")
    selected_clients = st.multiselect("Client", CLIENTS, default=CLIENTS)
    selected_bucket = st.multiselect("Bucket", BUCKETS, default=BUCKETS)
    st.divider()
    st.caption("Data demo dibuat otomatis dan tidak berasal dari institusi nyata.")

filtered = portfolio[portfolio["client_name"].isin(selected_clients) & portfolio["bucket"].isin(selected_bucket)].copy()
filtered_accounts = set(filtered["account_id"])
filtered_trail = trail[trail["account_id"].isin(filtered_accounts)]
filtered_payments = payments[payments["account_id"].isin(filtered_accounts)]

contact_rate = filtered_trail["contacted"].mean() if len(filtered_trail) else 0
ptp_total = filtered_payments["ptp_amount"].sum()
paid_total = filtered_payments["paid_amount"].sum()
kept_rate = (filtered_payments["status"] == "Paid").mean() if len(filtered_payments) else 0

kpi = st.columns(6)
kpi[0].metric("Accounts", f"{len(filtered):,}")
kpi[1].metric("Outstanding", f"Rp {filtered['outstanding'].sum()/1e6:,.1f}M")
kpi[2].metric("Activities", f"{len(filtered_trail):,}")
kpi[3].metric("Contact rate", f"{contact_rate:.1%}")
kpi[4].metric("Total PTP", f"Rp {ptp_total/1e6:,.1f}M")
kpi[5].metric("Kept rate", f"{kept_rate:.1%}")

tab1, tab2, tab3, tab4 = st.tabs(["Overview", "Collector Performance", "Reconciliation", "Data Preview"])

with tab1:
    left, right = st.columns(2)
    with left:
        st.subheader("PTP vs Paid by Client")
        by_client = filtered_payments.merge(filtered[["account_id", "client_name"]], on="account_id", how="left").groupby("client_name")[["ptp_amount", "paid_amount"]].sum()
        st.bar_chart(by_client)
    with right:
        st.subheader("Outstanding by Aging Bucket")
        aging = filtered.groupby("bucket")["outstanding"].sum().reindex(BUCKETS).fillna(0)
        st.bar_chart(aging)

with tab2:
    st.subheader("Collector Performance")
    perf = filtered_trail.groupby("collector").agg(
        activities=("account_id", "size"),
        contacted=("contacted", "sum"),
    )
    paid_by_collector = filtered_payments.groupby("collector")["paid_amount"].sum()
    perf["contact_rate"] = perf["contacted"] / perf["activities"]
    perf["paid_amount"] = paid_by_collector.reindex(perf.index).fillna(0)
    st.dataframe(perf.sort_values("paid_amount", ascending=False), use_container_width=True)

with tab3:
    st.subheader("PTP vs Payment Reconciliation")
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
        col.metric(label, int(value))
    st.dataframe(recon.sort_values("variance", ascending=False), use_container_width=True)

with tab4:
    st.subheader("Synthetic Data Preview")
    st.dataframe(filtered.head(50), use_container_width=True)
    st.download_button("Download demo portfolio CSV", filtered.to_csv(index=False), "collectionos_demo_portfolio.csv", "text/csv")
