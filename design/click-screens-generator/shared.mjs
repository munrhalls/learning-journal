// placeholder content shared by every layout
export const ORD = ['Latest','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth','Thirteenth','Fourteenth'];
export const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const back = days => { const d = new Date(Date.UTC(2026, 11, 7 - days)); return { s: `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`, y: `${MON[d.getUTCMonth()]} ${d.getUTCDate()}, 2026` }; };
export const TOPICS = ['data structures','system design','learning how to learn','UX design','general effectiveness','testing','building','AI'];
export const BLOCKS = [[null,['Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.']],
 ['Ut enim ad minim',['Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.','Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.']],
 ['Excepteur sint',['Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.','Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.']],
 ['Nemo enim ipsam',['Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos.','Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.']],
 ['At vero eos',['At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti.','Et harum quidem rerum facilis est et expedita distinctio nam libero tempore, cum soluta nobis est eligendi.']],
 ['Temporibus autem',['Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae sint.','Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias.']]];
