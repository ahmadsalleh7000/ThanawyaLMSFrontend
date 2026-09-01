# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: home-visual.spec.js >> public home visual baseline: english-desktop
- Location: e2e/home-visual.spec.js:42:3

# Error details

```
Error: expect(page).toHaveScreenshot(expected) failed

  Expected an image 1440px by 4593px, received 1440px by 3607px. 1471173 pixels (ratio 0.23 of all image pixels) are different.

  Snapshot: home-english-desktop.png

Call log:
  - Expect "toHaveScreenshot(home-english-desktop.png)" with timeout 15000ms
    - verifying given screenshot expectation
  - taking page screenshot
    - disabled all CSS animations
  - waiting for fonts to load...
  - fonts loaded
  - Expected an image 1440px by 4593px, received 1440px by 3607px. 1471173 pixels (ratio 0.23 of all image pixels) are different.
  - waiting 100ms before taking screenshot
  - taking page screenshot
    - disabled all CSS animations
  - waiting for fonts to load...
  - fonts loaded
  - captured a stable screenshot
  - Expected an image 1440px by 4593px, received 1440px by 3607px. 1471173 pixels (ratio 0.23 of all image pixels) are different.

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - link "Skip to content" [ref=e4] [cursor=pointer]:
    - /url: "#main-content"
  - banner [ref=e5]:
    - generic [ref=e6]:
      - link "Ahmed Programming Academy Secondary school programming" [ref=e8] [cursor=pointer]:
        - /url: /
        - generic [ref=e9]: A
        - generic [ref=e10]:
          - strong [ref=e11]: Ahmed Programming Academy
          - generic [ref=e12]: Secondary school programming
      - navigation "Main navigation" [ref=e13]:
        - generic [ref=e14]:
          - link "Home" [ref=e15] [cursor=pointer]:
            - /url: /
          - link "Courses" [ref=e16] [cursor=pointer]:
            - /url: /courses
          - link "Learning paths" [ref=e17] [cursor=pointer]:
            - /url: /bundles
          - link "About the academy" [ref=e18] [cursor=pointer]:
            - /url: /about
        - generic [ref=e19]:
          - button "العربية" [ref=e20] [cursor=pointer]:
            - generic [ref=e21]: 文
            - generic [ref=e22]: العربية
          - link "Login" [ref=e23] [cursor=pointer]:
            - /url: /login
            - text: Login
            - img [ref=e24]
    - navigation "Home page sections" [ref=e26]:
      - generic [ref=e27]:
        - link "Overview" [ref=e28] [cursor=pointer]:
          - /url: /#home
        - link "Choose grade" [ref=e29] [cursor=pointer]:
          - /url: /#grades
        - link "Programs" [ref=e30] [cursor=pointer]:
          - /url: /#courses
        - link "Why us" [ref=e31] [cursor=pointer]:
          - /url: /#why-us
        - link "How you learn" [ref=e32] [cursor=pointer]:
          - /url: /#journey
        - link "For whom" [ref=e33] [cursor=pointer]:
          - /url: /#audience
        - link "Start now" [ref=e34] [cursor=pointer]:
          - /url: /#start
  - main [ref=e37]:
    - generic [ref=e38]:
      - generic:
        - generic: </>
        - generic: "{ }"
        - generic: "01"
        - generic: =>
        - generic: "[ ]"
        - generic: "&&"
        - generic: const
        - generic: ( )
        - generic: "#"
        - generic: ++
        - generic: /**/
        - generic: fn()
        - generic: ===
        - generic: git
        - generic: npm
        - generic: API
        - generic: SQL
        - generic: λ
        - generic: $_
        - generic: /* */
        - generic: "404"
        - generic: "true"
        - generic: "::"
        - generic: 0x
        - generic: <div>
        - generic: "{};"
        - generic: "!=="
        - generic: await
        - generic: async
        - generic: JSON
        - generic: HTTP
        - generic: "200"
        - generic: CLI
        - generic: DOM
        - generic: CSS
        - generic: JS
        - generic: py
        - generic: C++
        - generic: "&&="
        - generic: "||"
        - generic: "??"
        - generic: "?."
        - generic: "@"
        - generic: ~/
        - generic: root
        - generic: sudo
        - generic: ">>>"
        - generic: "|>"
        - generic: "%"
        - generic: "*"
        - generic: "!="
        - generic: <=
        - generic: ">="
        - generic: :=
        - generic: NaN
        - generic: "null"
        - generic: React
        - generic: Vite
        - generic: Node
        - generic: DB
        - generic: JWT
        - generic: REST
        - generic: GET
        - generic: POST
        - generic: "404"
        - generic: "1010"
        - generic: 0b
        - generic: <
        - generic: ">"
        - generic: ^
        - generic: ~
        - generic: $()
        - generic: map()
        - generic: for()
        - generic: if()
        - generic: return
        - generic: class
        - generic: import
        - generic: export
        - generic: commit
      - generic [ref=e39]:
        - generic [ref=e40]:
          - generic [ref=e41]: Programming for Egyptian secondary students
          - heading "Learn programming. Succeed with confidence." [level=1] [ref=e42]
          - paragraph [ref=e43]: Clear lessons, practical exercises, and progress you can see.
          - generic "Understand the idea. Write the code. Test with confidence" [ref=e44]:
            - generic [ref=e45]: ">"
            - generic [ref=e46]: Understand the idea
            - generic [ref=e47]: _
          - generic [ref=e48]:
            - link "Choose your grade" [ref=e49] [cursor=pointer]:
              - /url: /#grades
              - text: Choose your grade
              - img [ref=e50]
            - link "Explore courses" [ref=e52] [cursor=pointer]:
              - /url: /courses
              - img [ref=e53]
              - text: Explore courses
        - generic [ref=e57]:
          - generic [ref=e58]:
            - generic [ref=e59]: ● ● ●
            - generic [ref=e60]: Interactive learning
          - generic [ref=e62]:
            - img [ref=e63]
            - text: Structured learning path
          - generic [ref=e65]:
            - generic [ref=e66]:
              - generic [ref=e67]:
                - generic [ref=e68]: Current lesson
                - strong [ref=e69]: Programming thinking foundations
              - generic [ref=e70]: 68%
            - generic [ref=e73]:
              - generic [ref=e74]:
                - img [ref=e75]
                - text: Concept explanation
              - generic [ref=e77]: Guided questions
              - generic [ref=e79]: Lesson assessment
    - region "Choose your grade. Start your journey." [ref=e81]:
      - generic:
        - generic: 01 / FOUNDATION
        - generic: 02 / ADVANCE
      - generic:
        - img
        - img
      - generic [ref=e82]:
        - generic [ref=e83]:
          - generic [ref=e84]: Choose your grade
          - heading "Choose your grade. Start your journey." [level=2] [ref=e85]
        - generic [ref=e86]:
          - article [ref=e87]:
            - img
            - generic [ref=e88]:
              - generic [ref=e89]:
                - generic [ref=e90]:
                  - img
                - generic [ref=e91]: "01"
              - generic [ref=e92]:
                - img [ref=e93]
                - text: Programming and AI subject support
            - generic [ref=e95]:
              - heading "First Secondary" [level=3] [ref=e96]
              - paragraph [ref=e97]: A program supporting First Secondary students with programming foundations, practice, and assessment preparation.
            - generic [ref=e98]:
              - generic [ref=e100]:
                - img [ref=e102]
                - definition [ref=e105]: "1"
                - term [ref=e106]: Programs
              - link "Explore grade programs" [ref=e107] [cursor=pointer]:
                - /url: /courses?grade=grade-1
                - generic [ref=e108]: Explore grade programs
                - img [ref=e109]
          - article [ref=e111]:
            - img
            - generic [ref=e112]:
              - generic [ref=e113]:
                - generic [ref=e114]:
                  - img
                - generic [ref=e115]: "02"
              - generic [ref=e116]:
                - img [ref=e117]
                - text: Academy continuation track
            - generic [ref=e119]:
              - heading "Second Secondary" [level=3] [ref=e120]
              - paragraph [ref=e121]: A skills continuation that develops prior programming knowledge and is not presented as an official Grade 2 subject.
            - generic [ref=e122]:
              - generic [ref=e124]:
                - img [ref=e126]
                - definition [ref=e129]: "3"
                - term [ref=e130]: Programs
              - link "Explore grade programs" [ref=e131] [cursor=pointer]:
                - /url: /courses?grade=grade-2
                - generic [ref=e132]: Explore grade programs
                - img [ref=e133]
    - region "Find the right program." [ref=e135]:
      - generic [ref=e136]:
        - generic [ref=e137]:
          - generic [ref=e138]:
            - generic [ref=e139]: Programs students choose
            - heading "Find the right program." [level=2] [ref=e140]
          - link "View all courses" [ref=e141] [cursor=pointer]:
            - /url: /courses
            - text: View all courses
            - img [ref=e142]
        - group "Filter programs by grade" [ref=e144]:
          - button "All selected programs" [pressed] [ref=e145] [cursor=pointer]:
            - img [ref=e147]
            - text: All selected programs
          - button "First Secondary" [ref=e148] [cursor=pointer]:
            - img [ref=e150]
            - text: First Secondary
          - button "Second Secondary" [ref=e153] [cursor=pointer]:
            - img [ref=e155]
            - text: Second Secondary
        - generic [ref=e159]:
          - article [ref=e160]:
            - img
            - 'link "View Course: Python from Beginner to Builder" [ref=e161] [cursor=pointer]':
              - /url: /courses/python-1
              - img [ref=e165]
              - generic [ref=e169]:
                - generic [ref=e170]: First Secondary
                - generic [ref=e171]:
                  - img [ref=e172]
                  - text: Free preview
            - generic [ref=e174]:
              - generic [ref=e175]:
                - 'generic "Course rating: 4.8" [ref=e176]':
                  - img [ref=e177]
                  - strong [ref=e179]: "4.8"
                - generic [ref=e180]:
                  - img [ref=e181]
                  - text: 8h 10m
              - heading "Python from Beginner to Builder" [level=3] [ref=e184]
              - generic [ref=e185]:
                - img [ref=e186]
                - generic [ref=e188]:
                  - generic [ref=e189]: Course outcome
                  - paragraph [ref=e190]: Build practical Python programs while mastering the fundamentals step by step.
              - generic [ref=e191]:
                - generic [ref=e192]:
                  - generic [ref=e193]: Course Price
                  - strong [ref=e194]: Free
                - link "View free course" [ref=e195] [cursor=pointer]:
                  - /url: /courses/python-1
                  - text: View free course
                  - img [ref=e196]
          - article [ref=e198]:
            - img
            - 'link "View Course: Web Development: HTML, CSS and JavaScript" [ref=e199] [cursor=pointer]':
              - /url: /courses/web-1
              - img [ref=e203]
              - generic [ref=e206]:
                - generic [ref=e207]: Second Secondary
                - generic [ref=e208]:
                  - img [ref=e209]
                  - text: Free preview
            - generic [ref=e211]:
              - generic [ref=e212]:
                - 'generic "Course rating: 4.7" [ref=e213]':
                  - img [ref=e214]
                  - strong [ref=e216]: "4.7"
                - generic [ref=e217]:
                  - img [ref=e218]
                  - text: 10h 50m
              - 'heading "Web Development: HTML, CSS and JavaScript" [level=3] [ref=e221]'
              - generic [ref=e222]:
                - img [ref=e223]
                - generic [ref=e225]:
                  - generic [ref=e226]: Course outcome
                  - paragraph [ref=e227]: Create responsive web pages and interactive browser experiences.
              - generic [ref=e228]:
                - generic [ref=e229]:
                  - generic [ref=e230]: Course Price
                  - strong [ref=e231]: EGP 250
                - link "View Course" [ref=e232] [cursor=pointer]:
                  - /url: /courses/web-1
                  - text: View Course
                  - img [ref=e233]
          - article [ref=e235]:
            - img
            - 'link "View Course: Building Applications with React.js" [ref=e236] [cursor=pointer]':
              - /url: /courses/react-1
              - img [ref=e240]
              - generic [ref=e243]:
                - generic [ref=e244]: Second Secondary
                - generic [ref=e245]:
                  - img [ref=e246]
                  - text: Free preview
            - generic [ref=e248]:
              - generic [ref=e249]:
                - 'generic "Course rating: 4.9" [ref=e250]':
                  - img [ref=e251]
                  - strong [ref=e253]: "4.9"
                - generic [ref=e254]:
                  - img [ref=e255]
                  - text: 12h 15m
              - heading "Building Applications with React.js" [level=3] [ref=e258]
              - generic [ref=e259]:
                - img [ref=e260]
                - generic [ref=e262]:
                  - generic [ref=e263]: Course outcome
                  - paragraph [ref=e264]: Build fast, modern interfaces with reusable React components.
              - generic [ref=e265]:
                - generic [ref=e266]:
                  - generic [ref=e267]: Course Price
                  - strong [ref=e268]: Free
                - link "View free course" [ref=e269] [cursor=pointer]:
                  - /url: /courses/react-1
                  - text: View free course
                  - img [ref=e270]
    - region "Clear teaching. Real practice. Visible progress." [ref=e272]:
      - generic:
        - img
        - img
      - generic [ref=e273]:
        - generic [ref=e274]:
          - generic [ref=e275]: Why Ahmed Academy?
          - heading "Clear teaching. Real practice. Visible progress." [level=2] [ref=e276]
        - generic [ref=e277]:
          - article [ref=e278]:
            - img [ref=e280]
            - generic [ref=e284]:
              - generic [ref=e285]: 01 · Understand before memorizing
              - heading "Explanation that starts at the student's level" [level=3] [ref=e286]
              - paragraph [ref=e287]: Each idea moves from a simple explanation to an example and question instead of passive watching.
          - article [ref=e288]:
            - img [ref=e290]
            - generic [ref=e291]:
              - generic [ref=e292]: 02 · A clear next step
              - heading "Organized study without distraction" [level=3] [ref=e293]
              - paragraph [ref=e294]: Grade, semester, unit, lesson, and practice stay in a clear order so the next step is obvious.
          - article [ref=e295]:
            - img [ref=e297]
            - generic [ref=e300]:
              - generic [ref=e301]: 03 · Trackable progress
              - heading "Progress students and parents can see" [level=3] [ref=e302]
              - paragraph [ref=e303]: Completed lessons and progress remain visible inside the account so study can be followed.
        - generic "Evidence from the current Ahmed LMS catalog" [ref=e304]:
          - generic [ref=e305]:
            - img [ref=e306]
            - generic [ref=e311]:
              - strong [ref=e312]: Real numbers, not broad promises
              - generic [ref=e313]: Calculated from current program records
          - generic [ref=e314]:
            - generic [ref=e315]:
              - term [ref=e316]: Course enrollments
              - definition [ref=e317]:
                - img [ref=e319]
                - text: 3,500
            - generic [ref=e324]:
              - term [ref=e325]: Average course rating
              - definition [ref=e326]:
                - img [ref=e328]
                - text: "4.8"
            - generic [ref=e330]:
              - term [ref=e331]: Instructors
              - definition [ref=e332]:
                - img [ref=e334]
                - text: "4"
            - generic [ref=e337]:
              - term [ref=e338]: Free preview lessons
              - definition [ref=e339]:
                - img [ref=e341]
                - text: "4"
          - generic [ref=e343]:
            - link "Preview a real lesson" [ref=e344] [cursor=pointer]:
              - /url: /course-preview/python-1
              - img [ref=e345]
              - text: Preview a real lesson
            - link "View all courses" [ref=e347] [cursor=pointer]:
              - /url: /courses
              - text: View all courses
              - img [ref=e348]
    - region "From lesson to exam." [ref=e350]:
      - generic:
        - img:
          - generic:
            - generic:
              - generic: "01"
            - generic:
              - generic: "02"
            - generic:
              - generic: "03"
            - generic:
              - generic: "04"
        - img:
          - generic:
            - generic:
              - generic: "01"
            - generic:
              - generic: "02"
            - generic:
              - generic: "03"
            - generic:
              - generic: "04"
      - generic [ref=e351]:
        - generic [ref=e352]:
          - generic [ref=e353]: How you'll learn
          - heading "From lesson to exam." [level=2] [ref=e354]
        - list [ref=e355]:
          - listitem [ref=e356]:
            - text: "01"
            - generic [ref=e357]:
              - img [ref=e359]
              - generic [ref=e362]: "01"
            - generic [ref=e363]: Learn
            - strong [ref=e364]: Understand the lesson
            - paragraph [ref=e365]: Clear explanations that follow your curriculum.
            - generic [ref=e367]: learn();
          - listitem [ref=e373]:
            - text: "02"
            - generic [ref=e374]:
              - img [ref=e376]
              - generic [ref=e380]: "02"
            - generic [ref=e381]: Practice
            - strong [ref=e382]: Code it yourself
            - paragraph [ref=e383]: Turn each idea into a guided programming exercise.
            - generic [ref=e385]: tasks.map(run);
          - listitem [ref=e391]:
            - text: "03"
            - generic [ref=e392]:
              - img [ref=e394]
              - generic [ref=e396]: "03"
            - generic [ref=e397]: Test
            - strong [ref=e398]: Check your understanding
            - paragraph [ref=e399]: Quick tests show you what to review next.
            - generic [ref=e401]: test(ready);
          - listitem [ref=e407]:
            - text: "04"
            - generic [ref=e408]:
              - img [ref=e410]
              - generic [ref=e411]: "04"
            - generic [ref=e412]: Progress
            - strong [ref=e413]: Watch yourself improve
            - paragraph [ref=e414]: Track lessons, scores, and overall progress.
            - generic [ref=e416]: progress += 1;
    - region "Clarity for students and parents." [ref=e422]:
      - generic:
        - img
        - img
      - generic [ref=e423]:
        - generic [ref=e424]:
          - generic [ref=e425]: Built for both roles
          - heading "Clarity for students and parents." [level=2] [ref=e426]
        - generic [ref=e427]:
          - article [ref=e428]:
            - generic [ref=e429]:
              - img [ref=e431]
              - generic [ref=e434]: For students
            - heading "Study clearly and always know your next step" [level=3] [ref=e435]
            - paragraph [ref=e436]: Short lessons, practice after every idea, and progress that helps you stay consistent.
            - list [ref=e437]:
              - listitem [ref=e438]:
                - img [ref=e439]
                - text: Short explanations starting from zero
              - listitem [ref=e441]:
                - img [ref=e442]
                - text: Practice and assessment after the lesson
              - listitem [ref=e444]:
                - img [ref=e445]
                - text: A clear view of what is complete and what remains
            - link "Start learning" [ref=e447] [cursor=pointer]:
              - /url: /register
              - text: Start learning
              - img [ref=e448]
          - article [ref=e450]:
            - generic [ref=e451]:
              - img [ref=e453]
              - generic [ref=e454]: For parents
            - heading "See study progress without guessing" [level=3] [ref=e455]
            - paragraph [ref=e456]: Clear visibility into completed lessons, progress, and enrolled programs.
            - list [ref=e457]:
              - listitem [ref=e458]:
                - img [ref=e459]
                - text: Progress summary for each student
              - listitem [ref=e461]:
                - img [ref=e462]
                - text: Programs and completed lessons
              - listitem [ref=e464]:
                - img [ref=e465]
                - text: Visibility into areas needing follow-up
            - link "Create parent account" [ref=e467] [cursor=pointer]:
              - /url: /register
              - text: Create parent account
              - img [ref=e468]
    - generic [ref=e472]:
      - img
      - img
      - generic [ref=e473]:
        - generic [ref=e474]: Start with your grade
        - heading "Ready to understand programming without the confusion?" [level=2] [ref=e475]
      - generic [ref=e476]:
        - link "Choose your grade" [ref=e477] [cursor=pointer]:
          - /url: /#grades
          - text: Choose your grade
          - img [ref=e478]
        - link "Create free account" [ref=e480] [cursor=pointer]:
          - /url: /register
          - text: Create free account
          - img [ref=e481]
  - contentinfo [ref=e483]:
    - generic [ref=e484]:
      - generic [ref=e485]:
        - generic [ref=e486]:
          - generic [ref=e487]: A
          - strong [ref=e488]: Ahmed Programming Academy
        - paragraph [ref=e489]: Programming explanation, practice, and progress visibility for secondary students and parents.
      - generic [ref=e490]:
        - heading "Explore" [level=2] [ref=e491]:
          - img [ref=e492]
          - text: Explore
        - link "Courses" [ref=e495] [cursor=pointer]:
          - /url: /courses
          - img [ref=e496]
          - text: Courses
        - link "About" [ref=e499] [cursor=pointer]:
          - /url: /about
          - img [ref=e500]
          - text: About
        - link "FAQ" [ref=e505] [cursor=pointer]:
          - /url: /faq
          - img [ref=e506]
          - text: FAQ
      - generic [ref=e509]:
        - heading "Support" [level=2] [ref=e510]:
          - img [ref=e511]
          - text: Support
        - link "Contact Us" [ref=e513] [cursor=pointer]:
          - /url: /contact
          - img [ref=e514]
          - text: Contact Us
        - link "Privacy Policy" [ref=e519] [cursor=pointer]:
          - /url: /privacy
          - img [ref=e520]
          - text: Privacy Policy
        - link "Terms of Service" [ref=e522] [cursor=pointer]:
          - /url: /terms
          - img [ref=e523]
          - text: Terms of Service
    - generic [ref=e526]:
      - generic [ref=e527]: © 2026 Ahmed Programming Academy
      - generic [ref=e528]: Built for Egyptian secondary students
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | 
  3  | async function prepareStableCapture(page) {
  4  |   await page.waitForLoadState('networkidle');
  5  |   await page.evaluate(() =>
  6  |     Promise.all(
  7  |       [...document.images]
  8  |         .filter((image) => !image.complete || !image.naturalWidth)
  9  |         .map((image) => image.decode()),
  10 |     ),
  11 |   );
  12 |   await page.addStyleTag({
  13 |     content: `
  14 |       *, *::before, *::after {
  15 |         animation: none !important;
  16 |         transition: none !important;
  17 |         caret-color: transparent !important;
  18 |         scroll-behavior: auto !important;
  19 |       }
  20 |     `,
  21 |   });
  22 |   await page.waitForTimeout(500);
  23 |   const publicHome = page.locator('.home-page');
  24 |   if (await publicHome.count()) {
  25 |     const homeHeight = await publicHome.evaluate((element) =>
  26 |       Math.ceil(element.getBoundingClientRect().height),
  27 |     );
  28 |     await page.addStyleTag({
  29 |       content: `.home-page { height: ${homeHeight}px !important; overflow: hidden !important; }`,
  30 |     });
  31 |   }
  32 | }
  33 | 
  34 | const publicScenarios = [
  35 |   { name: 'english-mobile', width: 390, height: 844, language: 'en' },
  36 |   { name: 'arabic-tablet', width: 768, height: 1024, language: 'ar' },
  37 |   { name: 'arabic-laptop', width: 1024, height: 900, language: 'ar' },
  38 |   { name: 'english-desktop', width: 1440, height: 1000, language: 'en' },
  39 | ];
  40 | 
  41 | for (const scenario of publicScenarios) {
  42 |   test(`public home visual baseline: ${scenario.name}`, async ({ page }) => {
  43 |     await page.setViewportSize({ width: scenario.width, height: scenario.height });
  44 |     await page.emulateMedia({ reducedMotion: 'reduce' });
  45 |     await page.addInitScript(
  46 |       (language) => localStorage.setItem('language', language),
  47 |       scenario.language,
  48 |     );
  49 |     await page.goto('/');
  50 |     await page.evaluate(() => document.fonts.ready);
  51 |     await prepareStableCapture(page);
> 52 |     await expect(page).toHaveScreenshot(`home-${scenario.name}.png`, {
     |                        ^ Error: expect(page).toHaveScreenshot(expected) failed
  53 |       animations: 'disabled',
  54 |       fullPage: true,
  55 |       timeout: 15_000,
  56 |     });
  57 |   });
  58 | }
  59 | 
  60 | for (const role of ['student', 'parent']) {
  61 |   test(`authenticated ${role} home visual baseline`, async ({ page }) => {
  62 |     await page.setViewportSize({ width: 1366, height: 900 });
  63 |     await page.emulateMedia({ reducedMotion: 'reduce' });
  64 |     await page.addInitScript((userRole) => {
  65 |       localStorage.setItem('language', 'en');
  66 |       localStorage.setItem(
  67 |         'lms_demo_user',
  68 |         JSON.stringify({
  69 |           name: `${userRole[0].toUpperCase()}${userRole.slice(1)} Tester`,
  70 |           email: `${userRole}@example.com`,
  71 |           role: userRole,
  72 |         }),
  73 |       );
  74 |     }, role);
  75 |     await page.goto('/');
  76 |     await page.evaluate(() => document.fonts.ready);
  77 |     await prepareStableCapture(page);
  78 |     await expect(page).toHaveScreenshot(`home-${role}-desktop.png`, {
  79 |       animations: 'disabled',
  80 |       fullPage: true,
  81 |       timeout: 15_000,
  82 |     });
  83 |   });
  84 | }
  85 | 
```