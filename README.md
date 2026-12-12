# CollectionOS Lite Demo v0.2

Public demo for collection performance, PTP monitoring, reconciliation, and privacy-first CSV preview.

The default dataset is generated synthetically at runtime. The optional CSV mode processes files in the active Streamlit session only and does not persist uploads. For a public demo, use synthetic or anonymized data only—never upload real customer, borrower, client, credential, or payment data.

## Supported CSV columns

Portfolio CSV requires: `account_id`, `client_name`, `outstanding`, `bucket`, `collector`.

Payment CSV is optional and requires: `account_id`, `ptp_amount`, `paid_amount`, `status`.

The reconciliation report can be downloaded from the Reconciliation tab.

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
streamlit run app.py
```

## Deployment

Deploy `app.py` on Streamlit Community Cloud using this folder as the app root. Keep the public demo repository free of private CMS source, credentials, password hashes, and real sample data.
