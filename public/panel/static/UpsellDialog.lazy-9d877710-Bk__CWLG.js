import{$c as e,Su as d,Vx as n,Xc as r,bb as i,gb as a,il as o,iy as s,rs as c,sy as l,ya as u}from"./sanity-BqjSn5Vq.js";import{t}from"./UpsellDescriptionSerializer-4ac6658b-DqIPLUk1.js";var f=n(),p=i(),m=l(r).withConfig({displayName:`StyledButton`,componentId:`sc-rev4e1-0`})(({theme:e})=>{let{space:n}=s(e);return`
      position: absolute;
      top: ${n[3]}px;
      right: ${n[3]}px;
      z-index: 20;
      background: transparent;
      border-radius: 9999px;
      box-shadow: none;
      color: ${d.hex};
      --card-fg-color: ${d.hex};
      :hover {
        --card-fg-color: ${d.hex};
      }
    `}),h=l.img.withConfig({displayName:`Image`,componentId:`sc-rev4e1-1`})`object-fit:cover;width:100%;height:100%;height:200px;`;function g(d){let n=f.c(29),{data:r,open:i,onClose:s,onPrimaryClick:l,onSecondaryClick:g,interpolation:_}=d,v;if(!r||!(i===void 0||i))return null;n[0]!==r.secondaryButton||n[1]!==g?(v=r.secondaryButton?.text?{text:r.secondaryButton.text,mode:`bleed`,tone:`default`,iconRight:c,...r.secondaryButton.url&&{target:`_blank`,rel:`noopener noreferrer`,as:`a`,href:r.secondaryButton.url},onClick:g}:void 0,n[0]=r.secondaryButton,n[1]=g,n[2]=v):v=n[2];let y=r.ctaButton?.text,b,x,S,C,w;n[3]===r.ctaButton.url?b=n[4]:(b=r.ctaButton.url&&{target:`_blank`,rel:`noopener noreferrer`,as:`a`,href:r.ctaButton.url},n[3]=r.ctaButton.url,n[4]=b),n[5]!==l||n[6]!==y||n[7]!==b?(x={text:y,mode:`default`,tone:`default`,...b,onClick:l},n[5]=l,n[6]=y,n[7]=b,n[8]=x):x=n[8],n[9]!==v||n[10]!==x?(S={cancelButton:v,confirmButton:x},n[9]=v,n[10]=x,n[11]=S):S=n[11],n[12]===s?C=n[13]:(C=p.jsx(m,{icon:a,mode:`bleed`,tone:`default`,onClick:s,tabIndex:-1,tooltipProps:null}),n[12]=s,n[13]=C),n[14]===r.image?w=n[15]:(w=r.image&&p.jsx(h,{src:r.image.asset.url,alt:r.image.asset.altText??``}),n[14]=r.image,n[15]=w);let T=r.image?2:0,E=r.image?0:4,D,O,k;return n[16]!==r.descriptionText||n[17]!==_?(D=p.jsx(o,{gap:4,paddingBottom:2,flexDirection:`column`,children:p.jsx(t,{blocks:r.descriptionText,interpolation:_})}),n[16]=r.descriptionText,n[17]=_,n[18]=D):D=n[18],n[19]!==D||n[20]!==T||n[21]!==E?(O=p.jsx(e,{padding:3,marginTop:T,paddingTop:E,children:D}),n[19]=D,n[20]=T,n[21]=E,n[22]=O):O=n[22],n[23]!==s||n[24]!==O||n[25]!==S||n[26]!==C||n[27]!==w?(k=p.jsxs(u,{id:`upsell-dialog`,onClose:s,onClickOutside:s,__unstable_hideCloseButton:!0,bodyHeight:`100%`,padding:!1,zOffset:800,footer:S,children:[C,w,O]}),n[23]=s,n[24]=O,n[25]=S,n[26]=C,n[27]=w,n[28]=k):k=n[28],k}export{g as default};