# 🧭 Step-by-step guide: building and publishing SpendWise

This guide explains how the project works and how to put it on GitHub with a free live link. Read it top to bottom once, then use it as a reference.

---

## Part 1: Get set up (10 minutes)

1. **Install VS Code** (code editor): https://code.visualstudio.com
2. **Install Git** (version control): https://git-scm.com/downloads
   Check it worked by opening a terminal and running:
   ```bash
   git --version
   ```
3. **Tell Git who you are** (only once per computer). Use the email on your GitHub account:
   ```bash
   git config --global user.name "Your Name"
   git config --global user.email "you@example.com"
   ```
4. **Optional:** in VS Code, install the **Live Server** extension. Right-click `index.html` and choose *Open with Live Server* to see changes instantly.

---

## Part 2: Understand the three files

Every website is made of three layers. Think of a house:

| File | Layer | House analogy |
|---|---|---|
| `index.html` | Structure | Walls and rooms |
| `style.css` | Looks | Paint and furniture |
| `script.js` | Behaviour | Electricity and plumbing |

### Step 1: The HTML (`index.html`)

The page is split into sections, each with an `id` so the navbar can link to it:

```
<header>   Navbar: logo, links, dark-mode button, mobile menu button
<main>
  #home      Hero: big headline, buttons, "Your snapshot" card
  #tracker   The app: summary cards, add-expense form, chart, expense list
  #features  Six feature cards
  #how       Three "How it works" steps
  #about     About the project and the tech used
</main>
<footer>   Your name, links, copyright
```

Key ideas:
- `<a href="#tracker">` jumps to the element with `id="tracker"`.
- The `<ul id="expense-list">` starts **empty**. JavaScript fills it in.
- Elements JavaScript needs to change (totals, list, chart) all have an `id`.

### Step 2: The CSS (`style.css`)

The file is split into numbered sections. The important tricks:

- **CSS variables:** colors are defined once at the top (`--primary`, `--bg`, ...). Dark mode simply redefines those variables under `body.dark`. Change `--primary` to try a new brand color.
- **Grid and Flexbox:** `display: grid` places cards in columns; `display: flex` lines things up in a row.
- **Sticky navbar:** `position: sticky; top: 0;` keeps the menu at the top while scrolling.
- **Responsive design:** the `@media (max-width: ...)` blocks at the bottom change the layout for tablets and phones (columns stack, hamburger menu appears).

### Step 3: The JavaScript (`script.js`)

The whole app follows one simple pattern:

```
expenses array  →  something changes  →  save to localStorage  →  render()
```

1. **Data:** all expenses live in one array:
   ```js
   let expenses = [
     { id: 1733750000000, name: "Coffee", amount: 3.5, category: "Food", date: "2026-12-09" }
   ];
   ```
2. **Add (`addExpense`)**: reads the form, checks the inputs are valid, `push`es a new object into the array, saves, and calls `render()`.
3. **Delete (`deleteExpense`)**: uses `filter` to keep every expense except the one clicked.
4. **Totals:** `reduce` adds up all amounts:
   ```js
   expenses.reduce((total, item) => total + item.amount, 0);
   ```
5. **Render (`render`)**: clears the list and rebuilds it, updates the summary cards and draws the category bars. The bars are just `<div>`s whose `width` is the category's percentage.
6. **Save and load:** `localStorage` only stores text, so we convert:
   ```js
   localStorage.setItem("spendwise-expenses", JSON.stringify(expenses)); // save
   JSON.parse(localStorage.getItem("spendwise-expenses")) || [];         // load
   ```
7. **Extras:** search and category filter (`getVisibleExpenses`), dark mode (adds the `dark` class to `<body>`), currency switcher, CSV export, mobile menu, and a small "toast" pop-up.

> 🔐 **Safety note:** the expense name is shown with `textContent`, not `innerHTML`, so whatever a user types is displayed as plain text and can't break the page.

### Step 4: Test it yourself

Open `index.html` in your browser and check:
- [ ] Clicking **Add** with an empty name shows an error
- [ ] Adding an expense updates the list, totals and chart
- [ ] ✕ deletes an item
- [ ] Refreshing the page keeps your data
- [ ] Search and the category filter work
- [ ] Dark mode switches and is remembered
- [ ] Export CSV downloads a file
- [ ] Making the window narrow shows the ☰ mobile menu

---

## Part 3: Make it yours (before publishing)

1. In `index.html`, find `Built by <span>Your Name</span>` in the footer and put your name.
2. Replace the two `href="#"` footer links with your GitHub and LinkedIn URLs.
3. In `README.md`, replace every `YOUR-USERNAME`, `Your Name` and `your-profile`.
4. Optional: change `--primary` in `style.css` to your favourite color.

---

## Part 4: Push it to GitHub

1. Go to https://github.com/new
   - **Repository name:** `expense-tracker`
   - **Public**
   - Do **not** tick "Add a README" (you already have one)
   - Click **Create repository**
2. Open a terminal **inside your `expense-tracker` folder** (in VS Code: *Terminal → New Terminal*) and run these one by one:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: SpendWise expense tracker"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/expense-tracker.git
   git push -u origin main
   ```
   If Git asks for a password, GitHub needs a **Personal Access Token** instead of your password, or sign in through the browser pop-up. (GitHub Desktop is an easier alternative if the terminal gives you trouble.)
3. Refresh your repo page on GitHub. You should see all the files and your README with screenshots.

---

## Part 5: Go live with GitHub Pages (free hosting)

1. In your repo, click **Settings** → **Pages** (left sidebar).
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Under **Branch**, choose **`main`** and folder **`/ (root)`**, then click **Save**.
4. Wait 1 to 2 minutes and refresh. A link appears at the top:
   `https://YOUR-USERNAME.github.io/expense-tracker/`
5. Open it. Your website is live! 🎉
6. Put that link in your README (the "Live demo" line) and in the repo's **About** box (the ⚙️ next to "About" on the repo's main page → *Website*).

---

## Part 6: Making changes later

Edit your files, then:
```bash
git add .
git commit -m "Describe what you changed"
git push
```
GitHub Pages updates the live site automatically within a minute or two.

---

## Part 7: Showcase it

1. **Pin it:** on your GitHub profile, click *Customize your pins* and select `expense-tracker`.
2. **Add topics** to the repo (About ⚙️): `javascript`, `html`, `css`, `expense-tracker`, `portfolio`.
3. **Share on LinkedIn:** a short post with a screenshot, what you built, what you learned, and the live link. Example:
   > I built SpendWise, a personal expense tracker using plain HTML, CSS and JavaScript. It has category charts, search, dark mode, CSV export and saves data in the browser. Live demo: (link) · Code: (link)
4. **Add it to your résumé** under Projects with the live link.

---

## 💡 Next challenges (to keep learning)

- Add an **Edit** button for each expense
- Add a **monthly budget** and show a warning when you pass it
- Add a **month picker** to see past months
- Draw a **pie chart** with the `<canvas>` element

Good luck, and have fun building! 🚀
