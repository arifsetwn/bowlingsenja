// Run before CSS so TV browsers fetch only the small image variants.
{
  const quality = new URLSearchParams(location.search).get('quality')
  const tv =
    /Android TV|SMART[- ]?TV|SmartHub|NetCast|Web0S|WebOS|Tizen|HbbTV|BRAVIA|CrKey|GoogleTV|AFT[A-Z0-9]+|TV Bro|MiTV|Viera|VIDAA|Android[^;)]*;[^)]*\bTV\b/i.test(
      navigator.userAgent,
    )
  const limited = navigator.deviceMemory > 0 && navigator.deviceMemory <= 2
  if (quality === 'low' || (quality !== 'normal' && (tv || limited)))
    document.documentElement.classList.add('tv-low')
}
