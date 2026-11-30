# Ad pixels (Meta and Google)

Built in v2.16.0 and switched off. Nothing loads and no cookie is placed until an id is set.

## Switching them on

One release, in this order:

1. Put the ids in `content/tracking.ts`:
   - `META_PIXEL_ID`: Meta Business Suite → Events Manager → Connect data → Web. The pixel's number, digits only.
   - `GOOGLE_TAG_ID`: Google Ads → Tools → Audience manager → Your data sources → Google tag. It starts with `AW-`.
   Either one alone works.
2. Add the section below to `public/privacy-policy/index.html`, after "Email list (the Field Brief)", and move the
   policy's effective date to the release date. Change the "Data sharing" paragraph as noted under the section.
3. Build, then open the site in a normal browser and check: the footer shows the ad-cookie line; "Turn off ad
   cookies" reloads the page with neither pixel loading; a browser sending Global Privacy Control loads neither.
4. In Meta Events Manager and Google Ads, confirm page views arrive.

## What a visitor sees

One line of small print at the bottom of the footer, no pop-up:

> This site uses cookies from Meta and Google to show Bruce Works ads to people who visited. Turn off ad cookies ·
> Privacy policy

A browser that sends Global Privacy Control, used "Turn off ad cookies", or opened `?count=off` gets no pixel.

## Privacy policy section (draft, for Bruce to approve)

```html
<h2 id="advertising-cookies">Advertising cookies</h2>
<p>This site uses the Meta Pixel and the Google tag. They place cookies in your browser and tell Meta and Google which pages of this site that browser opened, so we can show Bruce Works ads on Facebook, Instagram and Google to people who have visited, and see whether an ad led to a visit. They don&rsquo;t see what you type into our forms, and we don&rsquo;t send them your name, email address or phone number.</p>
<p>You can turn this off. Use &ldquo;Turn off ad cookies&rdquo; at the bottom of any page, and this site stops loading both in that browser. If your browser sends the Global Privacy Control signal, we never load them. You can also manage ad settings in your Meta and Google accounts.</p>
<p>Our visit counter, Cloudflare Web Analytics, is separate and uses no cookies.</p>
```

In "Data sharing", the first sentence says customer data is not shared with third parties for promotional or
marketing purposes. With the pixels on, add after it: "The advertising cookies described above are the one exception:
they tell Meta and Google that a browser visited this site. They never receive mobile opt-in information, phone
numbers or anything typed into a form." The mobile opt-in sentence that follows stays word for word (the SMS check
looks for it).
