---
title: 'Security issues was patched silently with the saying, "I cannot accept it, as it will be made public."'
slug: django-crm
pubDatetime: 2026-12-14T15:58:10Z
tags:
  - security
  - django-crm
description: "Stored XSS on django-crm. The maintainer closed my advisory, and the same fix landed on main a week later without advisory or credit."
---

## Background
readfirst’s engine found a security issue and I reported it as a security advisory on 2026-11-08 with a patch pr. Then the maintainer reacted with interesting answers, as if they hadn't checked their own code and I strived to make sure they caught wrong understandings. But unfortunately, they tried to cover it up as functional improvements. I declined suggestion and they arbitrarily closed the advisory and patched silently on the next commit(6fd4710, 2026-11-21).

## Specifics of The Issue

It is stored XSS issue on django-crm(django-crm-admin of PyPI) version 3.1.0 and below. If someone just send a email to mailbox that CRM reads, script in that email can be run inside CRM with the authority of staff who opened it, and attacker doesn't need any account of CRM for this.

I found 3 paths about this and line numbers are all from commit 4118388.

### 1. HTML body
In crm/views/view_original_email.py, it fetches whole raw email by IMAP(`BODY[]`, line 35) and give the body to template with `mark_safe(body)`(line 103), then crm/templates/crm/email.html prints it as `{{ body }}` in the CRM's origin as it is. There was no step that cleaning it before.

### 2. Plain-text body
If email is text/plain, body is going to `linebreaks(body)`(line 68) but Django's linebreaks is not escaping when there is no `autoescape=True` option. So even plain-text email can make real script with `<script>` in it, because it is passed to the same `mark_safe` of line 103.

### 3. Subject in the import list
crm/utils/import_emails.py makes the link of each email with `mark_safe(f'<a href="#" onClick="{onclick}">{subject}</a>')`(line 197-199) and the subject header goes in there directly. For this one staff don't need to open the email, only opening the import list is enough to run it.

### About "mail providers sanitize emails"
Maintainer said this is the reason they can't accept it, but I think it is wrong for all of 3 paths. Webmail cleans HTML when showing the mail in its own page, but CRM is not using that page and downloading raw mail through IMAP by itself. And for plain-text and subject, there is no HTML from the first time so providers have nothing to clean, it is CRM code who makes them to HTML.

I explained about this 3 times(Nov 10, Nov 10, Nov 14) with file names and line numbers, but they didn't checked it.

### Impact
Script runs with session of who viewed it, so it can do anything that viewer can do in CRM. Especially when superuser opens it, Django admin is in same origin so script can even add new staff account, and that account still remains after the email deleted. I scored CVSS 6.1 for normal staff and 9.3 for the case superuser opens it.

### Fix
I sent fix pr with 2 test files into private fork of advisory on 2026-11-08.
- show body inside `<iframe sandbox srcdoc="{{ body|force_escape }}">`
- change to `linebreaks(body, autoescape=True)` and remove the `mark_safe`
- make subject link by `format_html('<a href="#" onClick="{}">{}</a>', onclick, subject)`

After they closed advisory arbitrarily on 2026-11-14, exactly same 3 changes was landed on main at 6fd4710(2026-11-21) and released at 3.1.1(2026-11-22) without any advisory or credit. If you use django-crm, please update into 3.1.1.

## Comparison

You can see both diffs by yourself.
- my pr on the advisory's private fork: [fork-pr-1.diff](/django-crm/fork-pr-1.diff)
- the commit on their main: [main-6fd4710.diff](/django-crm/main-6fd4710.diff)

Both diffs are starting from same file versions of commit 4118388(email.html `452c4d2`, import_emails.py `a01262c`, view_original_email.py `8dbd0ec`), and below lines are same in both of them.

| File | Change |
|---|---|
| crm/utils/import_emails.py | `mark_safe(f'<a href="#" onClick="{onclick}">{subject}</a>')` → `format_html('<a href="#" onClick="{}">{}</a>', onclick, subject)` |
| crm/utils/import_emails.py | `from django.utils.safestring import mark_safe` → `from django.utils.html import format_html` |
| crm/views/view_original_email.py | `linebreaks(body)` → `linebreaks(body, autoescape=True)` |
| crm/views/view_original_email.py | `context['body'] = mark_safe(body)` → `context['body'] = body` |
| crm/views/view_original_email.py | `from django.utils.safestring import mark_safe` removed |
| crm/templates/crm/email.html | `{{ body }}` → `<iframe sandbox ... srcdoc="...{{ body\|force_escape }}...">` |

Their commit has some more things, CSP meta tag and `referrerpolicy` on the iframe and same `autoescape=True` in other 2 files, but there is no test in it.

And the maintainer already knew my pr. On 2026-11-13 they suggested me "You could use the title "Show the original email in a sandboxed frame" and omit the specific details.", and the title of my pr was "Show the original email in a sandboxed frame instead of marking its HTML safe".

In the CHANGELOG of 3.1.1, other lines have "by @..." but this one is just "- Enhance HTML safety and formatting in email handling", without any credit.

The full text of the advisory and comments is here: [GHSA-x3xq-jjw6-6x42](/django-crm/advisory/) ([plain text](/django-crm/advisory-GHSA-x3xq-jjw6-6x42.txt))
