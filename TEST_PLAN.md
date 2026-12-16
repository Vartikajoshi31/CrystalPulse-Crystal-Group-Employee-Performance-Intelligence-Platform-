# CrystalPulse — QA Test Plan & Verification Checklist

## 1. Authentication & Role-Based Routing
- [ ] **Manager Login**: `manager@crystalgroup.com` / `manager123` redirects to `/manager`.
- [ ] **Employee Login**: `employee@crystalgroup.com` / `employee123` redirects to `/employee`.
- [ ] **Invalid Credentials**: Displays clear error alert without crashing.
- [ ] **Route Protection**: Employee visiting `/manager` is redirected to `/employee`; Manager visiting `/employee` is redirected to `/manager`.

## 2. Manager Dashboard & Review Flow
- [ ] **Directory**: Loads 20 Crystal Group employees; search, department filter, and status filter update results.
- [ ] **Validation**: Submitting without employee, all 3 scores (1–5), or comment (<10 chars) is blocked with inline error.
- [ ] **Duplicate Prevention**: Submitting a second review for the same employee and month is rejected.
- [ ] **Crystal AI**: Clicking "Generate AI Feedback" produces editable draft; works in both Gemini API mode and fallback mode.
- [ ] **Persistence**: Submitted review appears in `/manager/employees/[id]` and persists across page refresh.

## 3. Employee Dashboard & Timeline
- [ ] **Data Isolation**: Employee sees only their own reviews.
- [ ] **Timeline**: Sorted newest-to-oldest; expanding/collapsing cards reveals scores, comment, and AI insights.
- [ ] **Charts & AI Insights**: Trend chart and Personal Growth Insights render from actual saved reviews.
