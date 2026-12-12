# Requirements Traceability Matrix (RTM) & Defect Log

## 1. Requirements Traceability Matrix (RTM)

| Req ID | Business Requirement | Test Case ID(s) | Test Layer | Automated Status |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-01** | Users must authenticate with valid credentials and block locked accounts | `AUTH-01`, `AUTH-02`, `AUTH-03` | UI (Playwright) | Automated (Pass) |
| **REQ-02** | Users must complete end-to-end item selection and checkout payment | `TXN-01`, `TXN-02`, `TXN-05` | UI (Playwright) | Automated (Pass) |
| **REQ-03** | System must block incomplete checkout forms (missing name/postal code) | `TXN-03`, `TXN-04` | UI (Playwright) | Automated (Pass) |
| **REQ-04** | Backend API must enforce valid HTTP status codes, JSON schemas & 2s SLA | `API-01` to `API-06` | API (Playwright) | Automated (Pass) |
| **REQ-05** | Transaction batch audit must classify P1 ledger errors vs P2 metadata gaps | `AUDIT-01` to `AUDIT-03` | Data Audit (Node.js) | Automated (Active) |

---

## 2. Reproducible Defect Log (Verified on Practice Endpoints)

| Defect ID | Target System | Summary | Severity | Priority | Steps to Reproduce | Expected vs. Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DEF-01** | SauceDemo UI (`problem_user`) | Last Name field overwrites First Name input during checkout | Critical | P1 | 1. Log in as `problem_user`.<br>2. Add item to cart and click Checkout.<br>3. Enter First Name, then type Last Name. | **Expected:** First and Last Name fields store separate values.<br>**Actual:** Typing in Last Name overwrites First Name, blocking form submission. | Open |
| **DEF-02** | SauceDemo UI (`problem_user`) | Product catalog renders identical broken/placeholder image across all 6 items | Major | P2 | 1. Log in as `problem_user`.<br>2. View product cards on `/inventory.html`. | **Expected:** Each item displays its respective product photo.<br>**Actual:** All 6 items display the same placeholder image (`sl-404.jpg`). | Open |
| **DEF-03** | JSONPlaceholder REST API | `POST /posts` returns `201 Created` (`id: 101`) without persisting resource for subsequent `GET` | Minor | P3 | 1. Send `POST /posts` with valid transfer JSON payload (`201` returned with `id: 101`).<br>2. Send `GET /posts/101`. | **Expected:** Subsequent `GET /posts/101` returns the newly created record.<br>**Actual:** `GET /posts/101` returns `404 Not Found` (stateless mock behavior). | Known Mock Limitation |
