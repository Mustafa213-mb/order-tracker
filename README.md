# Order Tracker: Frontend + MuleSoft API

A small order-management dashboard. The screen you see in the browser (the **frontend**) gets its data from a **MuleSoft API** that I built with Mule 4 and DataWeave.

It shows how a modern UI and an API-led integration layer work together in one project.

> All data in this project is fictional.

---

## What it does

- Shows a list of orders with customer, status, items, total and age.
- Summary cards at the top: total orders, revenue, orders in transit, delivered orders.
- Filter by status (New, Shipped, Delivered, Cancelled) and search by order ID or customer name.
- Click any order to open a details panel with its items and prices.
- Works on phone, tablet and desktop.
- If the MuleSoft API is not running, the page automatically uses demo data, so it never shows a blank screen.

## How it works

```
Browser (frontend)  -->  Mule API (experience)  -->  Mule (process)  -->  Mule (system)
 index.html + app.js     GET /api/orders           DataWeave adds        reads orders.json
                         GET /api/orders/{id}      totals, labels, age   (swap for a database)
```

- **Experience layer:** the two endpoints the frontend calls, plus error handling.
- **Process layer:** a DataWeave script (`enrich-orders.dwl`) that filters orders and adds calculated fields.
- **System layer:** reads the raw order data from `orders.json`. In a real project this would be a database, SAP or Salesforce connector.

## Project structure

```
order-tracker/
├── frontend/
│   ├── index.html        page structure
│   ├── style.css         design and responsive layout
│   ├── app.js            fetches data, filters, renders, details panel
│   └── mock/orders.json  demo data used when the API is not running
├── mulesoft-api/
│   ├── pom.xml                         Maven config (Mule 4.6, HTTP connector)
│   ├── mule-artifact.json
│   └── src/main/
│       ├── mule/order-tracker.xml      all flows (experience, process, system, errors)
│       └── resources/
│           ├── orders.json             raw order data
│           ├── config.yaml             port setting (8081)
│           └── dwl/enrich-orders.dwl   DataWeave transformation
└── README.md
```

## What you need

- **Anypoint Studio** (with Mule runtime 4.4 or newer) to run the API
- **Node.js** (only if you want to run the frontend with `npx serve`; VS Code Live Server also works)

You can run just the frontend without Studio. It will use the demo data.

---

## How to use it

### Option A: Frontend only (quickest)

1. Open a terminal in the `frontend` folder.
2. Run:
   ```
   npx serve .
   ```
3. Open the address it prints (usually `http://localhost:3000`).

You will see the dashboard with the line **"Data source: demo data (Mule API not reachable)"** at the top.

> Do not open `index.html` by double-clicking it. Browsers block loading the demo data from a file path. Use `npx serve .` or the VS Code **Live Server** extension.

### Option B: Frontend + MuleSoft API (full project)

**Step 1: Start the API**

1. Open Anypoint Studio.
2. Go to **File → Import → Anypoint Studio → Packaged mule application / Anypoint Studio project from File System**.
3. Choose the `mulesoft-api` folder and finish the import. Wait while Studio downloads the dependencies.
4. Right-click the project → **Run As → Mule Application**.
5. Wait for the console to say the app is **DEPLOYED**.

**Step 2: Test the API in your browser**

| What you want | Open this address |
|---|---|
| All orders | `http://localhost:8081/api/orders` |
| Only shipped orders | `http://localhost:8081/api/orders?status=SHIPPED` |
| One order | `http://localhost:8081/api/orders/ORD-1001` |
| A missing order (shows the 404 error) | `http://localhost:8081/api/orders/ORD-9999` |

Valid status values: `NEW`, `SHIPPED`, `DELIVERED`, `CANCELLED`. Order IDs go from `ORD-1001` to `ORD-1012`.

**Step 3: Start the frontend**

Run `npx serve .` inside the `frontend` folder and open it in your browser.
The top of the page should now say **"Data source: MuleSoft API"**.

---

## Change things

| I want to... | Do this |
|---|---|
| Use a different API address (for example CloudHub) | Change `API_BASE` at the top of `frontend/app.js` |
| Change the API port | Edit `http.port` in `mulesoft-api/src/main/resources/config.yaml` |
| Add or edit orders | Edit `mulesoft-api/src/main/resources/orders.json` (and `frontend/mock/orders.json` for the demo data) |
| Change the calculated fields | Edit `mulesoft-api/src/main/resources/dwl/enrich-orders.dwl` |
| Change colors | Edit the variables at the top of `frontend/style.css` |

## Troubleshooting

- **Page says "demo data" but the API is running:** check that the API address in `app.js` matches the port, and that Studio shows the app as deployed.
- **"Port 8081 already in use":** stop the other app, or change the port in `config.yaml` and in `API_BASE`.
- **Studio cannot download dependencies:** check your internet connection and Maven settings, then right-click the project → **Maven → Update Project**.
- **Blank page or the demo data does not load:** you probably opened the file directly. Serve it with `npx serve .`.

## Deploy

- **Frontend:** upload the `frontend` folder to Vercel, Netlify or GitHub Pages. It works as a static site with the demo data.
- **API:** deploy the Mule app to CloudHub (a free trial account is enough), then put its URL in `API_BASE`.

## Tech stack

MuleSoft Mule 4 · Anypoint Studio · DataWeave 2 · HTTP Connector · HTML5 · CSS3 · JavaScript (ES6)

## Ideas to extend it

- Replace the file in the system layer with a Database or Salesforce connector
- Add `POST /api/orders` with validation
- Add a client ID policy in API Manager
- Describe the API in RAML or OAS and publish it to Anypoint Exchange
- Add a Postman collection

## Author

Mustafa Burhanuddin
