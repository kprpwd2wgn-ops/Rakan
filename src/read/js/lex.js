/* What the letter rules (PH.analyze in engine.js) need to know about words: which sound a letter team makes in which
   word, the heart words, names, and the words whose letters meet by chance (grasshopper has no sh).
   Written on 22 Dec 2026 against the CMU Pronouncing Dictionary: every note the page gives for the 6,700 most common
   words and every word of the page was compared with how the word is really said (tools/read-rules.py does it again).
   Base words only: helps, helped, helping, helper … are found by RS.bases. */
window.RS = window.RS || {};
(function () {
'use strict';
const S = s => new Set(s.split(/\s+/).filter(Boolean));

const CHUNKS = `a.bil.i.ty a.ble a.bra.ham a.broad ac.a.dem.ic a.cad.e.my ac.cept.a.ble ac.cept.ance ac.ces.sor.ies ac.ci.dent.al.ly ac.cord.ance ac.coun.ta.bil.i.ty
ac.count.a.ble ac.count.ant ac.cur.a.cy ac.cur.ate ac.id ac.knowl.edge ac.quire ac.qui.si.tion a.cre a.cross ac.tiv.i.ty ac.tu.al ad.ap.ta.tion add.ed
add.ing ad.di.tion.al ad.e.laide ad.e.quate ad.min.is.tered ad.min.is.tra.tion ad.min.is.tra.tive ad.min.is.tra.tor ad.mir.al ad.mit.ted a.dor.a.ble
a.dri.an ad.ven.tur.ous ad.vis.er ad.vi.sor.y aer.i.al aes.thet.ic af.fil.i.ate af.ford.a.ble af.ghan.is.tan a.fraid aft.er aft.er.math aft.er.wards
ag.es ag.ing a.gree a.greed ag.ri.cul.tur.al al.be.it al.fred a.li.en al.leg.ed.ly al.li.ance al.low.ance al.read.y al.to.geth.er am.a.teur am.a.zon
a.mer.i.can am.phib.i.an a.nal.y.sis an.a.lyst an.a.lyze a.nat.o.my an.cient an.dre and.y an.gel ang.er an.gle an.gry an.i.mal an.i.mat.ed
an.i.ma.tion an.i.me an.kle an.ni.ver.sar.y an.nu.al a.non.y.mous a.noth.er an.tic.i.pat.ed an.to.ni.o an.xi.e.ty an.xious an.y an.y.bod.y an.y.time
an.y.way a.pol.o.gize a.pol.o.gy ap.par.ent ap.pear.ance ap.ple ap.ply ap.pre.ci.ate ap.pre.ci.a.tion ap.pro.pri.ate ap.prov.al a.pril a.ra.bi.a
a.ra.bi.an ar.a.bic ar.bi.trar.y ar.chae.ol.o.gist ar.cher.y ar.chi.tec.tur.al ar.e.a ar.gu.a.bly ar.mies arm.y ar.riv.al ar.til.ler.y art.ist
art.work a.sia a.sian a.sleep as.sem.bled as.sem.bly as.sist.ance as.so.ci.ate as.so.ci.a.tion as.ton.ished as.tron.o.mer ath.ens ath.let.ic a.tom.ic
at.tend.ance au.di.ence au.di.o aus.tral.ia aus.tral.ian aus.tri.a au.thor.i.ty au.thor.ized au.to.mat.ic au.to.mat.i.cal.ly au.ton.o.mous au.ton.o.my
a.vai.la.bil.i.ty a.vail.a.ble av.a.lanche av.e.nue av.er.age ave.raged a.vi.a.tion a.wake a.ward a.ware a.way awe.some a.while bach.e.lor back.yard
bac.te.ri.a ba.ker.y bal.ance ba.nan.a bar.ack bar.on bat.ter.y bat.tle.field beat.en be.gin.ning be.hav.ior be.hav.ior.al be.hav.iour be.ing bel.gium
be.lov.ed ben.e.fi.cial ben.e.fit be.tween bev.er.ly be.yond bi.as bil.lboard bil.lion bi.nar.y bi.o.di.ver.si.ty bi.og.ra.phy bi.o.log.i.cal
bi.ol.o.gy bish.op bod.y bomb.er boss.y both.er boun.dar.y boy.friend brace.let bra.zil.ian bridg.es bril.liant brit.ain brit.ish broad.er brok.er
broth.er brows.er bry.an bud.get bul.gar.i.a bull.y bun.gee bur.eau bur.i.al bur.y bus.es busi.ness busi.ness.es busi.ness.man bus.y buy.er buy.ing
cab.in cab.i.net ca.ble ca.fe cal.en.dar cal.or.ies cam.el cam.er.a cam.ou.flage ca.na.di.an can.on can.yon ca.pa.bil.i.ty ca.pac.i.ty cap.i.tal
cap.i.tol car.a.van car.din.al ca.rib.be.an car.riage cas.es ca.shier cas.u.al cas.ual.ties cat.a.log cat.a.logue cat.e.go.ry ca.the.dral catho.lic
caus.es cel.e.brate cel.e.bra.tion cem.e.ter.y cen.tre cen.tur.y ce.re.al cer.e.mo.ny cer.tif.i.cate cham.pi.on chanc.es chang.es cha.os chap.el
char.ac.ter char.ac.ter.is.tic char.ac.ter.ized charg.er charg.es char.i.ta.ble char.i.ty chas.es cheap.er chem.i.cal chem.is.try chil.e choc.o.late
choic.es chor.us chron.ic cin.cin.nat.i cin.e.ma ci.ting cit.i.zen cit.y civ.ic civ.il ci.vil.ian civ.i.li.za.tion clar.i.fy clar.i.ty clear.ance
clev.er cli.ent clin.ic clin.i.cal clos.es clos.et cloud.y co.a.li.tion coast.al coh.en co.in.ci.dence col.lab.o.ra.tion col.league co.lom.bi.a
co.lo.ni.al col.o.ny col.or col.our co.lum.bi.a col.umn come.back co.me.di.an com.e.dy com.et com.fort.a.ble com.ic com.mand.er com.men.tar.y
com.mis.sion.er com.mit.ted com.mit.ting com.mod.i.ty com.pan.ion com.par.a.ble com.par.i.son com.pas.sion.ate com.pat.i.ble com.pel.ling
com.pet.i.tive com.pet.i.tor com.pli.ance com.ply com.pos.er com.pos.ite com.put.er con.fer.ence con.fig.u.ra.tion con.grats con.grat.u.la.tions
con.gress con.gres.sion.al con.gres.sman con.science con.scious con.sec.u.tive con.se.quence con.se.quent.ly con.sid.er con.sid.er.a.ble
con.sid.er.a.bly con.sid.er.ate con.sid.er.a.tion con.spir.a.cy con.sti.tu.tion.al con.sum.er con.ta.gious con.tain.er con.tam.i.nate con.tem.po.rar.y
con.tin.u.al.ly con.tin.ue con.tin.u.ous con.trar.y con.trib.ute con.trol.ling con.tro.ver.sial con.ven.ience con.ven.ient con.ven.tion.al cook.ie
cook.ies co.op.er.ate co.op.er.a.tion co.op.er.a.tive co.or.di.na.tion co.or.di.na.tor cop.y cop.y.right cor.al count.er cour.age cours.es cous.in
cov.er cov.er.age crat.er cray.on cre.ate cre.a.tion cre.a.tive cre.a.tiv.i.ty cre.a.tor cred.i.bil.i.ty cred.it creep.y crim.i.nal cri.te.ri.a
crit.ic crit.i.cal crit.i.cize croc.o.dile crunch.y cul.tur.al cu.ri.os.i.ty cu.ri.ous curl.y cur.ric.u.lum cus.tom.er cut.er cut.est cy.cle cy.cling
cyl.in.der dair.y dam.age dan.ger dan.ger.ous dar.ling deal.er de.bris de.clare de.cline dec.o.rate de.crease ded.i.cat.ed ded.i.ca.tion de.fend.er
def.i.cit def.i.nite.ly def.i.ni.tion de.for.es.ta.tion de.gree del.a.ware del.e.gates del.e.ga.tion de.lib.er.ate.ly del.i.cate de.liv.er de.liv.er.y
dem.o dem.o.crat dem.o.crat.ic dem.o.graph.ic de.ni.al dent.ist de.ployed de.ploy.ment de.pos.it de.pressed de.pres.sion dep.u.ty de.scribe
de.scrip.tion des.ert des.ig.nat.ed de.sign.er des.per.ate de.spite de.stroy de.struc.tion de.struc.tive de.troit dev.as.ta.ting de.vel.op di.a.be.tes
di.ag.nosed di.ag.no.sis di.a.gram di.a.logue di.am.e.ter dia.mond di.an.a di.a.ry dic.tion.ar.y die.sel di.et dif.fer.ence dif.fer.ent
dif.fi.cul.ties dif.fi.cult.y dig.i.tal di.men.sion.al di.ning di.plo.ma dip.lo.mat.ic di.rec.tor.y dirt.y dis.ad.van.tage dis.ap.pear dis.ap.point.ed
dis.ap.point.ing dis.ap.point.ment dis.ap.prove dis.ci.pline dis.cov.er.y dis.cre.tion dis.crim.i.na.tion dis.ease dish.wash.er dis.or.der
dis.pos.a.ble dis.pos.al dis.tin.guish div.er doc.u.ment doc.u.men.tar.y doc.u.men.ta.tion dodg.ers do.ing dom.i.nant dom.i.nate doz.en drag.on
dra.mat.ic dra.mat.i.cal.ly driv.en dur.a.ble dur.a.tion dy.ing dy.nam.ic ea.gle ea.si.er ea.si.est east.ern eat.en ech.o e.clipse ec.o.nom.ic
e.con.o.mist e.con.o.my edg.es ed.it ed.i.tor ed.i.to.ri.al ed.u.cate ed.u.ca.tion ed.u.ca.tion.al ef.fi.cien.cy ef.fi.cient e.gyp.tian eight.y
ei.ther e.lab.o.rate e.lec.tor.al e.lec.tric.i.ty e.lec.tron.ic el.e.gant el.e.ment el.e.men.ta.ry el.e.phant el.e.vat.ed el.e.va.tion el.e.va.tor
e.lev.en el.i.gi.ble e.lim.i.nate e.lim.i.na.tion else.where em.bed.ded e.mo.tion.al em.per.or em.pi.re em.ploy.ee em.ploy.er e.na.bled e.na.bling
en.cour.age en.cy.clo.pe.di.a en.dan.gered en.e.my en.er.get.ic en.er.gy en.gage en.gine en.gland en.glish en.joy.a.ble ent.er en.tered
en.thu.si.as.tic en.ti.tled en.tre.pre.neur en.tre.prene.urs en.vi.ron.ment.al en.vi.ron.ment.al.ist ep.ic ep.i.sode e.qual.i.ty e.quip.ment e.quipped
eq.ui.ty e.quiv.a.lent e.ras.er es.pe.cial.ly eth.i.cal eth.ics eu.ro eu.rope eu.ro.pe.an eur.o.pe.ans e.val.u.ate e.val.u.a.tion e.vap.o.rate
eve.ning e.ven.tu.al.ly ev.er ev.ery ev.ery.day ev.i.dence ev.i.dent ev.o.lu.tion ex.ag.ger.ate ex.am.i.na.tion ex.am.ine ex.cep.tion.al ex.ci.ted
ex.ci.ting ex.ec.u.tive ex.hib.it ex.ot.ic ex.pe.ri.ence ex.per.i.ment ex.per.i.ment.al ex.plic.it ex.plor.er ex.te.ri.or ex.tra.or.di.nar.y eye.brow
eye.lash fab.u.lous fac.es fa.cil.i.tate fa.cil.i.ty fac.ul.ty fail.ure fai.lures fair.y fall.en fa.mil.iar fam.i.ly fare.well fash.ion fa.tigue
fat.i.ma fa.vor.a.ble fa.vor.ite fa.vour.ite feath.er feb.ru.ar.y fed.er.al fed.er.a.tion fem.i.nine fem.i.nist fer.rar.i few.er fic.tion.al fig.ure
filth.y fi.na.le fin.est fin.ger fin.ish fin.ish.es fi.re.arms fire.fight.er fish.er.man fla.min.go flex.i.bil.i.ty flor.ence flow.er flu.ent.ly
flu.id fol.low.ers fool.ish foot.age forc.es for.eign for.est for.ev.er for.get.ting for.um found.er frag.ile frame.work fred.er.ick freez.er
fre.quen.cy fre.quent fright.en fron.tier func.tion.al fund.rais.ing fu.ner.al fu.ri.ous fur.y gad.get gal.ax.y gal.ler.y gar.ci.a gar.y gas.o.line
gath.er gen.er.al gen.er.ate gen.er.a.tion gen.er.a.tor ge.ner.ic gen.er.os.i.ty gen.er.ous gen.e.sis ge.net.ic gen.ius gen.o.cide gen.re gen.tle.man
gen.tle.men ge.o.graph.ic ge.o.graph.i.cal ge.og.ra.phy ge.om.e.try geor.gia ghan.a gi.ant gin.ger giv.en gla.cier glo.ri.ous go.ing gold.en good.bye
gor.geous gov.ern.ance gov.erned gov.ern.ing gov.ern.ment gov.ern.ment.al gov.er.nor grad.u.al.ly grad.u.ate grad.u.a.tion grand.par.ents gran.ite
graph.ic grat.i.tude grav.i.ty greg.or.y gro.cer.y grump.y guar.an.tee guar.an.teed guar.di.an guid.ance guide.book guide.lines guilt.y guin.ea
gui.tar hab.it hab.i.tat hal.lo.ween han.dling hand.out hand.y hard.y hash.im ha.tred haz.ard head.er head.quart.ers health.y heath.er heav.en heav.y
he.brew hel.i.cop.ter her.ald her.i.tage hi.lar.i.ous his.pan.ic his.to.ri.an hol.i.day hol.o.caust hom.er hon.est hon.est.y hon.ey hon.or hon.our
hors.es hos.pi.tal.i.ty hous.es how.ev.er hu.man.i.tar.i.an hu.man.i.ty hu.mid.i.ty hu.mil.i.ty hun.dred hun.gar.y hun.ger hun.gry hy.brid hy.dro.gen
hy.giene hy.poth.e.sis ice.berg i.con.ic i.de.a i.de.ol.o.gy id.i.om i.mag.i.na.tion i.mag.ine im.me.di.ate im.mi.grant im.pe.ri.al im.plied im.plies
in.cor.por.ate in.cor.po.rat.ed in.cred.i.ble in.cred.i.bly in.di.a in.di.an in.dig.e.nous in.di.vid.u.al.ly in.do.ne.sia in.do.ne.sian in.dus.tri.al
i.nev.i.ta.ble i.nev.i.ta.bly in.flu.ence in.flu.en.tial in.form.al in.fra.struc.ture in.gre.di.ents in.hab.i.tants in.her.it.ed i.nit.i.at.ed
i.ni.tia.tive in.qui.ry in.spi.ring in.sti.tu.tion.al in.stru.ment.al in.sur.ance in.te.gral in.te.grat.ed in.te.gra.tion in.tel.lec.tu.al in.ter.act
in.ter.ac.tion in.ter.ac.tive in.ter.est in.ter.im in.te.ri.or in.ter.me.di.ate in.ter.na.tion.al i.ra.ni.an i.raq.i ir.rel.e.vant i.saac is.lam.ic
is.rael is.rae.li i.tal.ian i.vor.y jan.et jan.u.ar.y jap.a.nese jeal.ous jes.se jo.el jo.ey josh.u.a jour.nal.ist judg.es ju.dic.i.ar.y juic.y
ju.li.an jun.ior kan.ga.roo ka.ra.te ken.ya ki.lom.e.ter ki.lom.e.tre knowl.edge ko.a.la ko.re.an lab.o.ra.to.ry lak.ers lan.guage lan.guages lat.in
laur.en lay.er lay.out leath.er leg.a.cy leg.end leg.en.dar.y le.gion leg.is.la.tion leg.is.la.tive leg.is.la.ture leg.it le.git.i.mate lei.sure
lem.on length.y le.on leon.ard leop.ard less.er lev.el lev.er.age lev.y li.a.bil.i.ty li.a.ble li.am li.ar lib.er.al lib.er.a.tion lib.er.ty
li.brar.i.an li.bra.ries li.brar.y lieu.ten.ant light.ning lim.it lim.i.ta.tions lin.e.ar line.up lin.ux li.on liq.uid lis.ten.er lit.er.a.cy
lit.er.al.ly lit.er.ar.y lit.er.a.ture lit.i.ga.tion liv.er liz.ard log.ic log.i.cal los.er los.es lot.ter.y lou.i.si.an.a lov.er loy.al loy.al.ty
luck.y lu.is ly.ing lyr.ics ma.chi.ner.y mag.a.zine mag.ic mag.i.cal mag.net.ic mag.nif.i.cent maj.es.ty ma.jor.i.ty make.up ma.lay.sia man.age man.ga
man.go man.goes ma.nil.a ma.nip.u.la.tion man.u.al man.uel man.u.fac.ture man.us.cript man.y ma.ple mar.a.thon mar.i.time mark.er mar.riage marsh.al
ma.te.ri.al math.e.mat.i.cal math.e.mat.ics ma.trix ma.tur.i.ty may.a may.or me.chan.ic me.chan.i.cal med.al me.di.a me.di.an med.i.cal med.i.care
med.i.ca.tion med.i.cine me.die.val med.i.ta.tion med.i.ter.ra.ne.an me.di.um meg.a mel.on mem.or.a.ble me.mo.ri.al mem.o.rize mem.o.ry men.u merg.er
mer.it mes.sen.ger mess.y met.al me.te.or meth.od met.ro.pol.i.tan mi.cro mi.cro.chip mi.cro.phone mi.cro.scope mi.cro.wave might.y mi.grants mi.grate
mi.gra.tion mile.stone mil.i.tar.y mi.li.tia mil.lion min.er.al min.ers min.i min.i.mal min.i.mum min.is.ter min.is.try mi.nor.i.ty min.ute mir.a.cle
mis.er.a.ble mis.er.y miss.ing mis.takes mo.bil.i.ty mod.el mod.er.ate mod.ern mod.est mod.i.fied mod.ule mo.lec.u.lar mol.e.cules mon.e.tar.y mon.ey
mon.i.ca mon.i.tor mon.u.ment mood.y mor.al mo.ral.i.ty more.o.ver mor.tal.i.ty mos.qui.to moth.er mu.nic.i.pal mu.se.um mu.tu.al mys.te.ri.ous
mys.ter.y nash.ville na.tion.al na.tion.al.ist na.tion.al.i.ty na.tion.wide nat.u.ral nav.i.ga.tion ne.bras.ka nec.es.sar.y neg.a.tive ne.go.ti.ate
ne.go.ti.a.tions nei.ther neph.ew neth.er.lands neu.tral nev.er nev.er.the.less ni.ge.ri.a ni.ge.ri.an ni.ke nine.teen nine.ty no.ah no.ble
nom.i.nat.ed nom.i.na.tion nom.i.nee none.the.less north.east north.ern nor.we.gian no.ta.bly nov.el now.a.days no.where nu.cle.ar nu.mer.ous
nur.ser.y nurs.es nu.tri.tion o.a.sis o.be.di.ent ob.serv.er ob.vi.ous oc.ca.sion.al oc.cur.ring of.fic.er off.line o.ften ol.ive on.go.ing on.ion
o.pen.er op.er.a op.er.ate op.er.a.tion op.er.a.tion.al op.er.a.tive op.er.a.tor o.pin.ion op.tion.al or.al or.ange or.di.nar.y or.gan.ic
o.ri.en.ta.tion o.ri.ent.ed or.i.gin o.rig.i.nal oth.er oth.er.wise ot.ta.wa out.er ov.en o.ver.all ow.en ow.ing ox.y.gen pa.cif.ic pag.es pak.is.tan
pal.ace pal.es.tin.i.an pan.a.ma pan.el pan.ic par.a par.a.dise par.a.graph par.al.lel par.a.med.ic pa.ram.e.ters par.ent par.ish park.er par.lia.ment
par.lia.men.tar.y par.tic.i.pants par.tic.i.pate par.tic.i.pa.tion par.tic.u.lar par.ties part.y pas.sen.ger pas.sion.ate pass.port pass.word pat.ent
pa.thet.ic pa.tience pa.tient pa.tri.ots pa.trol pe.cul.iar pe.des.tri.an pen.al.ty pen.ding pen.guin peo.ple per.cent.age per.form.ance per.form.ers
pe.ri.od per.mit.ted per.son.al per.so.nal.i.ties per.son.al.i.ty per.suade per.sua.sion per.sua.sive pe.tro.le.um phar.ma.ceu.ti.cal phe.nom.e.non
phil.ip.pines phil.o.soph.i.cal phi.los.o.phy phon.ics pho.to.graph pho.to.graph.y phras.es phys.i.cal phys.ics piec.es pi.erre pi.geon pine.ap.ple
pi.one.er pit.y plac.es plan.et plat.i.num play.off play.sta.tion pleas.ant plumb.er po.di.um po.em po.et po.e.try poi.son.ous pol.i.cy pol.ish
po.lit.i.cal pol.i.ti.cian pol.i.tics pop.u.lar pop.u.lar.i.ty pop.u.la.tion port.a.ble port.er port.fo.li.o por.tu.guese pos.i.tive pos.si.bil.i.ty
pos.si.bly post.er pot.ter.y pov.er.ty pow.ell pow.er pred.a.tor pref.er.ence pre.lim.i.nar.y pre.mier pre.miere prem.is.es pre.mi.um prep.a.ra.tion
pre.scrip.tion pres.ence pres.ent pres.en.ta.tion pre.sent.er pre.sent.ing pres.er.va.tion pres.i.den.cy pres.i.dent pres.i.den.tial pres.ti.gious
pre.su.ma.bly pre.vi.ous pric.es pri.mar.y pri.or pri.or.i.ty pris.on priv.i.lege priz.es prob.a.bil.i.ty prob.a.bly prob.le.mat.ic proc.ess
proc.ess.es proc.es.sor pro.duc.er prod.uct pro.duc.tiv.i.ty pro.fes.sion.al prof.it prof.it.a.ble pro.gram pro.gramme pro.gram.mer pro.gram.ming
pro.gres.sion pro.gres.sive pro.hib.it.ed proj.ect prom.i.nent prom.ise pro.mo.tion.al pro.nun.ci.a.tion prop.er prop.er.ty proph.et pro.pos.al
prop.o.si.tion pros.per.i.ty pro.test.ers pro.vid.er prov.ince prox.im.i.ty psy.chi.at.ric psy.cho.log.i.cal psy.chol.o.gy pub.lic.i.ty pub.lish.er
puer.to punc.tu.al pun.ish qual.i.fi.ca.tion qua.li.fi.ca.tions qual.i.fied qual.i.ty quart.er quart.er.back que.bec queens.land qui.et rac.es
ra.di.a.tion rad.i.cal ra.di.o ra.di.us raid.ers rain.for.est rain.y rais.es ram.a.dan rand.y rang.er rang.es rap.id rath.er ra.ti.o ra.tion.al re.act
re.ac.tion read.y rea.gan re.a.lise re.a.lis.tic re.al.i.ty re.a.lize rea.son rea.son.a.ble rea.son.a.bly re.bel.lion reb.els re.ceipt re.ceiv.er
re.cep.tion.ist rec.i.pe re.cip.i.ent rec.og.nise rec.og.ni.tion rec.og.nize rec.om.men.da.tion re.cov.er.y re.cre.a.tion.al re.cruit ref.er.ee
ref.er.ence ref.er.en.dum re.fer.ring re.flect re.flec.tion ref.uge ref.u.gee reg.i.ment re.gion re.gion.al reg.is.ter reg.is.tra.tion re.gret
reg.u.lar reg.u.late reg.u.la.tion reg.u.la.to.ry re.ha.bil.i.ta.tion rel.a.tive rel.e.vant re.li.gion re.li.gious re.mark.a.ble re.mind.er re.mov.al
ren.ais.sance re.new.a.ble re.ply rep.re.sent rep.re.sen.ta.tion rep.re.sent.ed rep.re.sent.ing rep.re.sents rep.u.ta.tion re.quest re.quire
re.qui.ring re.search.er res.er.va.tion res.er.voir res.i.dence res.i.dent res.i.den.tial res.ig.na.tion re.sist.ance res.o.lu.tion re.spect
re.spec.tive re.spond re.sponse re.spon.si.bil.i.ty re.spon.si.ble res.taur.ants re.store re.strict.ed re.stric.tions re.tail.ers re.treat re.u.sa.ble
rev.e.la.tion rev.e.nue rev.e.nues re.viv.al rev.o.lu.tion rev.o.lu.tion.ar.y re.ward reyn.olds rhet.or.ic rich.ards rich.ard.son rick.y ri.dic.u.lous
ri.fle rig.id ri.ot ris.en ris.es risk.y rit.u.al riv.er riy.adh rob.ber.y rob.ert.son ro.bot.ics rock.y ron.ald rook.ie roost.er ros.es round.a.bout
roy.al ru.in rur.al rus.sian sa.cred sa.eed safe.ty sal.ad sal.ar.y salm.on salt.y sanc.tu.ar.y sand.ers sar.a sat.el.lite sat.is.fac.tion sat.is.fy
sat.ur.day sat.urn sav.age scar.y sce.nar.i.o sce.ner.y sched.ule schol.ar sci.ence sci.en.tif.ic sci.en.tist scoot.er scor.pi.on screw.driv.er
sea.bed sea.son.al se.bas.tian sec.ond sec.on.dar.y se.cret sec.re.tar.y sec.u.lar self.ish sell.er sem.i sen.ate sen.a.tor sen.ior sens.es
sen.si.tiv.i.ty sep.a.rate sep.a.ra.tion se.quel se.quence se.ri.al se.ri.ous serv.er set.tling set.up sev.en sev.en.teen sev.enth sev.en.ty sev.er.al
shad.ow sha.king share.hold.ers shar.on sheph.erd sher.iff shoot.er shop.keep.er show.er sib.lings sig.nif.i.cance sig.nif.i.cant sil.i.con sim.i.lar
sim.ply sim.u.la.tion si.mul.ta.ne.ous.ly sing.a.pore sit.u.a.ted sit.u.a.tion siz.es skel.e.ton slip.per.y sneak.er snow.flake so.cia.ble so.cial.ist
so.ci.e.ty so.di.um soft.ware sol.dier sol.id sol.i.dar.i.ty some.times son.ic soon.er so.phis.ti.ca.ted sourc.es south.east south.ern sovere.ign
sovere.ign.ty so.vi.et spac.es span.ish spe.cial.ist spe.cia.lized spe.cial.ty spe.cif.ic spe.cif.i.cal.ly spec.i.fi.ca.tions spec.i.fied
spec.tac.u.lar spec.u.la.tion spic.es spir.it spir.i.tu.al spokes.per.son squir.rel sta.bil.i.ty sta.di.um stag.es start.up stat.ic stat.ue stat.us
stead.y ster.ling steth.o.scope stick.y stom.ach stor.age straight.for.ward strat.e.gy strength.en strik.er struc.tur.al strug.gling stu.di.o stud.y
sub.mit.ted sub.scrib.ers sub.se.quent sub.sid.i.ar.y sub.urb sub.ur.ban suf.fi.cient sug.ar sug.ar.y suit.a.ble suit.case sum.mar.y
su.per.in.ten.dent su.pe.ri.or sup.ply sup.port.er sup.port.ive sup.po.sed.ly su.preme sur.geon sur.ger.y sur.viv.al sus.pi.cion sus.tain.a.ble
sweat.er sym.bol.ic syn.thet.ic syr.i.an sys.te.mat.ic ta.ble tal.ent talk.a.tive tal.ons tax.pay.er tech.no.log.i.cal tech.nol.o.gy te.di.ous
teen.ag.er tel.e.graph tel.e.phone tel.e.vi.sion tem.per.a.ture tem.po.rar.y ten.ants ten.ure ter.ri.bly ter.rif.ic ter.ri.to.ri.al the.a.ter
the.a.tre the.ol.o.gy the.o.ret.i.cal the.o.ry ther.a.pist ther.a.py there.aft.er there.by ther.mom.e.ter thirst.y thor.ough threat.en thresh.old
thrill.er through.out ti.tle tod.dler to.geth.er to.ky.o to.ler.ance tol.er.ant top.ic tour.ist tow.el tow.er to.yo.ta trac.es trade.mark trad.ers
tra.di.tion.al trag.e.dy trag.ic trail.er train.er trans.ac.tion trans.late trans.la.tion trans.la.tor trans.mis.sion trans.mit.ted trans.par.en.cy
trans.par.ent trans.port trans.por.ta.tion trav.el trav.el.ling trea.sur.er trea.sur.y treat.y trev.or tri.an.gle trib.ute trick.y tril.o.gy trin.i.ty
tri.o tri.umph trop.i.cal trust.wor.thy tues.day tu.i.tion turk.ish ty.ing typ.i.cal uk.rai.ni.an un.be.lie.va.ble un.cle un.der.grad.u.ate un.ea.sy
un.em.ployed un.em.ploy.ment un.ex.pect.ed un.ion us.er us.er.name us.es us.ing u.su.al u.til.i.ty vac.uum val.id val.u.a.ble val.ue var.i.a.ble
var.i.a.tion va.ri.e.ty var.i.ous var.y veg.an veg.e.ta.ble ve.loc.i.ty ven.ez.ue.la ven.ice ven.om ven.ue ver.i.fy ver.y vet.er.an vi.a.ble
vic.to.ri.an vid.e.o vi.et.nam vi.o.lat.ed vi.o.la.tion vi.o.lin vir.tu.al vis.i.ble vis.it vis.i.tor vlad.i.mir vo.cab.u.lar.y voic.es vol.ume
vol.un.tar.y vol.un.teer vot.er vow.el voy.age vul.ner.a.ble wag.es wag.on ware.house war.ri.or wealth.y wear.a.ble weath.er wednes.day west.ern
what.ev.er when.ev.er where.as wher.ev.er wheth.er who.ev.er wick.ed wid.ow wik.i.pe.di.a wild.er.ness wind.y with.draw.al with.in wiz.ard wom.an
wom.en wood.en work.out wrest.ling ze.bra`;
RS.lex = {
  /* learnt by heart: the letters do not say what the secrets say */
  heart: S(`honour bureau yeah the a to do you your yours yourself of said was they are were where there here what who whose whole whom whoever one two once eye come some done
    love have give live could would should people because friend school again against laugh laughter enough does many any busy business pretty sure
    eight great break through though thought buy woman women want wash watch water word work world warm door floor poor four pour son front money
    month other mother brother another nothing none touch young country cousin double trouble only put push pull full both says been hour honest
    honor island isle aisle listen often answer beautiful beauty ocean minute early learn heard earth bear pear wear gone move prove lose shoe
    canoe won wonder oven cover above glove dove sugar machine police unique father mr mrs ms dr their theirs heir weird heart aunt iron straight
    doubt debt cupboard knowledge wednesday february queue choir tongue sew yacht soldier tomb bury sword wolf colonel sergeant muscle beloved
    recipe karate mayor toward towards ourselves lieutenant approve improve remove`),
  /* heart words he surely knows already: no colour, to keep the page calm */
  easy: S('the a to do you your of said was they are were what who one two have come some put says been there where here could would should'),

  /* they only look like a heart word with an ending (shoulder is not should + er) */
  not_heart: S('shoulder offer bother liver'),

  /* names have their own sounds: no colours */
  names: S(`mumbai yorkshire chile houston louisville douglas vancouver thompson thames allen oxford stanford harvard puerto vladimir leonard richardson missouri melbourne louisiana seoul maya murray sean zurich munich buddha chennai sinai azerbaijan ahmed ahmad ali aisha aicha amal amina anas bader badr bandar dana dalal fahad fahd fahed faisal faysal farah faris fatima ghada hala hamad hamed
    hana hassan hasan hessa huda hussain hussein ibrahim jana jasmine jassim joud khaled khalid lama lamia latifa layan leen lina lulu lujain maha maher majed majid
    maryam mariam mazen mohamed mohammed mohammad muhammad mona muna musab mustafa nada nader naif najla nasser noor noora nora nouf noura nour
    omar osama raed raghad rakan rana rania rashed rashid rayan reem renad ryan saad saeed said saleh salem salma salman sami sara sarah saud saif sultan
    tala talal tariq thamer turki waleed walid yasser yazeed yara yasmin yousef yusuf zaid zain zainab zayed zeid ziyad
    adam alex alice amy andrew anna anthony ben betty billy bob carl carlos charlie charlotte chris christopher daisy dan daniel danny david diego
    ella emily emma eric ethan george harry helen henry jacob james jane jean jennifer jenny jill jim joe john johnny jose joseph josh
    julia julie karen kate katie keith kevin kim laura leo lewis lily linda lisa liz louis louise lucas lucy luke maria mario martin mary matt matthew
    max megan mia michael michelle mike molly nancy neil nicholas nick oliver oscar paul peter phil phoebe rachel ralph ray rebecca robert roger rosa rosie
    roy sally sam samuel sofia sophia sophie stephen steve steven susan teddy theo thomas tim tina toby tom tommy tony victoria walter william zoe
    riyadh jeddah makkah mecca medina madinah dammam khobar taif abha tabuk saudi arabia arab arabic kuwait bahrain qatar doha dubai oman yemen iraq iran
    syria egypt cairo jordan lebanon palestine jerusalem morocco tunisia algeria libya sudan somalia turkey istanbul thailand hawaii shanghai taiwan haiti
    america africa asia europe australia china japan india france germany spain italy russia canada mexico brazil london paris korea ukraine
    islam muslim quran ramadan eid hajj umrah allah`),

  /* ow says the name of O (snow); in every other known word it says ow (cow) */
  ow_o: S(`owed know show low grow slow throw follow yellow window snow flow bowl row bow blow shadow arrow narrow owe own widow swallow tomorrow pillow elbow
    rainbow fellow crow glow tow mow below borrow hollow shallow sparrow willow burrow sorrow meadow marshmallow mellow bellow unknown wheelbarrow
    grown known shown thrown blown flown growth owner scarecrow snowman snowball snowflake snowstorm snowy bungalow rowboat bowling overflow
    glasgow moscow owen slowly lowest blowhole windowsill grownup sideshow mower overgrown stow lower minnow barrow snowmen crossbow`),
  ow_w: S(`how now down town brown cow allow crowd flower power tower shower towel crown clown vowel owl powder eyebrow frown gown growl howl prowl fowl
    cowboy cowgirl drown drowsy plow wow pow chow nowadays download somehow downtown however trowel rowdy howdy browse brow sundown breakdown countdown
    cauliflower sunflower powerful superpower horsepower coward allowance brownie downstairs downhill meltdown lowdown uptown dowry endow ow meow
    showery downpour cowshed flowerpot slowdown upside rundown nightgown wallflower watchtower crowded midtown`),
  /* ou */
  ou_or: S('courtroom discourse courthouse intercourse four fourteen fourteenth fourth course court source pour resource mourn gourd courtyard racecourse outsource'),
  ou_oo: S('acoustic boulevard rouge boutique camouflage bouquet soup group youth route tour tourist tourism routine coupon souvenir toucan cougar ghoul troupe wound youtube regroup youthful subgroup'),
  ou_u: S('jealousy touchdown countryside youngster untouched young touch country cousin double trouble couple southern tough'),
  ou_o: S('soul shoulder mould boulder poultry smoulder'),
  ou_er: S('courageous tournament journey journal courage encourage discourage nourish flourish courtesy journalist journalism courteous'),
  our_er: S('colour favour favourite neighbour neighbourhood behaviour harbour humour flavour honour labour rumour vapour odour armour savour glamour parlour'),
  /* oo: short as in book, u as in blood, or the two o's belong to two chunks */
  oo_short: /(good|book|look|took|cook|foot|wood|hood|hook|wool|shook|brook|crook|stood|soot(?!h)|nook|rook)/,
  oo_u: /(blood|flood)/,
  oo_no: /^(coop(er)|coord|zoolog|coopt)/,
  /* ea */
  ea_short: new RegExp('(head|bread|spread|thread|tread|dread|health|wealth|feather|leather|weather|heather|breakfast|(^|al)ready|readi(ly|ness)|heavy|heavi(ly|er|est)|heaven|' +
    'sweat|threat|treasur|pleasur|measur|meant(?!ime)|dealt|dead|death|deaf|instead|homestead|steady|steadi|jealous|zealous|weapon|meadow|peasant|pleasant|pheasant|' +
    'cleans(e|i)|breath(?![ei])|stealth|dreamt|leapt|breast|realm|breadth|endeavo)'),
  ea_a: /(great|break(?!f)|steak)/,
  ea_no: S(`thereafter noticeable vengeance mileage pineapple giveaway whereabouts pageant hereafter changeable area idea create creation creative creator creativity recreate recreation react reaction reactor reactive reality realistic realize realise theater theatre korean
    european caribbean mediterranean nuclear linear cereal ideal seattle montreal lineage nausea permeate genealogy caveat preamble deactivate chelsea area guinea
    reappear rearrange reassure reassemble realign readjust reaffirm reactivate reapply oceania laureate meander miscreant spontaneous oleander`),
  ear_er: S('learnt early earlier earliest earth earthquake earthworm unearth heard overheard learn learner earn earnings earnest search research researcher pearl yearn rehearse rehearsal hearse earl'),
  ear_air: S('bear pear wear swear underwear footwear sportswear forbear teddybear wearable bearable unbearable'),
  ear_ar: S('heartbreaking heart hearty sweetheart heartbeat hearth heartbroken wholehearted'),
  /* ai */
  ai_in: S('porcelain certainty uncertainty mountain fountain captain curtain villain certain uncertain bargain britain chaplain mountaineer certainly portrait chieftain'),
  ai_no: S('samurai renaissance reconnaissance archaic mosaic algebraic naive prosaic laity'),
  oa_no: S('oasis koala boa cocoa coalition protozoa oases coagulate'),
  oi_no: S('repertoire going doing undergoing ongoing outgoing heroin heroic heroine stoic coincide coincidence coincidentally egoist soloist choir reservoir memoir'),
  /* ie, ei, ey */
  ie_e: S(`field piece niece believe belief chief brief thief priest grief grieve relieve relief achieve achievement shield yield shriek siege fiend diesel
    retrieve wield hygiene thieve disbelief believer battlefield airfield masterpiece timepiece medieval`),
  ie_ear: S('fierce pierce pier tier cashier frontier'),
  ie_i: S('untie magpie necktie'),
  ei_e: S('receive receiver receipt ceiling deceive deceit perceive conceive neither either protein caffeine seize seizure leisure'),
  ei_a: S('vein veil reign rein reindeer beige unveil surveillance'),
  ey_a: S('hey grey obey disobey prey survey convey whey they'),
  eigh_i: S('height heighten sleight'),
  /* ui, u */
  ui_oo: S('fruit juice juicy suit cruise bruise recruit suitcase suitable lawsuit pursuit nuisance grapefruit swimsuit spacesuit wetsuit tracksuit unsuitable'),
  gu: S('guess guest guide guidance guitar guitarist guilt guilty guise disguise guild guard guardian guarantee lifeguard bodyguard safeguard guy guinea guideline'),
  ui_i: S('build building built rebuild biscuit circuit builder outbuilding'),
  au_no: S('restaurant gauge chauffeur mauve'),
  ew_o: S('sew'),
  /* ch */
  ch_k: S(`architectural psychic psychiatrist psychiatry psychiatric characterization anarchy choreography techno charismatic anchorage biotechnology psyche archaeological munich czech christine christopher michael nicholas characterize christmas character characteristic chorus stomach echo ache headache toothache stomachache backache earache chemistry chemist chemical orchestra anchor mechanic
    mechanical mechanism chaos chaotic chord chrome chromosome technology technological technique technical technician scheme schedule scholar scholarship orchid architect
    architecture archive monarch monarchy psychology psychologist psychological school choir chronic chronicle synchronize christian christianity bronchitis leprechaun trachea
    hierarchy patriarch charisma chameleon archaeology epoch cholera chlorine chloroform biochemistry chemotherapy preschool schooner chris chorale archaeologist choral tech alchemy inchoate cochlea schizophrenia`),
  ch_sh: S('chef machine machinery parachute brochure chute mustache moustache chicago michigan chandelier chalet chiffon chic crochet quiche ricochet pistachio charade chauffeur cache'),
  /* letters that meet by chance: two words, or a start and a word */
  split: {
    sh: S('grasshopper mishap dishonest disheartened household threshold dishearten dishonor mishandle'),
    th: S('lighthouse anthill sweetheart pothole hothouse outhouse knighthood adulthood parenthood priesthood boathouse hothead sainthood foothill foothills warthog posthumous asthma'),
    ph: S('uphill loophole haphazard shepherd uphold upheld peephole upholstery upheaval cupholder'),
    ng: S('congressional congratulate congratulation congratulations congrats congregation ongoing engage engagement ungrateful congratulate congratulations engrave engross engulf ingredient ingrown'),
    nk: S('mankind unkind unknown unkempt unkindness pumpkin thanksgiving unknowingly'),
    ew: S('farewell homework rewrite reward rewind sidewalk framework firework fireworks somewhere elsewhere firewood likewise beware bewilder forewarn housework rework housewife rewarding'),
    ea: S('whereas yeah'), ck: S('')
  },
  /* ng says ng before e and i too */
  ng_ok: S(`prolong prolonged upbringing singer ringer hanger stringer swinger bringer longer longest stronger strongest younger youngest finger fingertip fingernail hunger anger linger bringing singing ringing hanging
    swinging stinging flinging clinging springing wringing winging banging longing belonging belongings belonged thronging stringing banged hanged longed winged coathanger malinger lingering angered lingered fingerprint`),
  /* ending -ed after s: these say t (based); the others say d (used) */
  sed_t: S('decease diagnose base chase erase promise purchase release increase decrease focus lease cease crease grease practise ase replace bias canvas case embarrass trespass gas bus dose premise'),
  /* soft g inside a word: g says j */
  soft_g: S(`giant giraffe gentle gentleman general generally generation generate generous germ german germany magic magical magician engine engineer engineering imagine
    imagination imaginary energy energetic danger dangerous endanger stranger gem gym gymnastics gymnasium ginger gel genius geography geometry geology vegetable vegetarian angel legend legendary gesture oxygen digital
    original origin originally religion religious intelligent intelligence tragic logic logical fragile agent agency agenda urgent emergency pigeon register registration gigantic gypsy
    manager management passenger messenger teenager ranger hygiene hydrogen nitrogen region regional tangerine margin virginia georgia suggestion suggest suggested
    detergent allergic allergy algebra genie gender gene genetic gently genuine generosity ingenious challenger villager voyager budget budge gorgeous courageous advantageous
    apologize biologist biological technological psychological geological zoologist strategic nostalgic surgeon surgery surgical burgeon dungeon digest digestion digestive
    congested exaggerate exaggeration legislation tragedy eligible agile rigid fidget gadget widget midget register gentlemen giants gingerbread refugee larger largest huger strangest algae collegiate
    analogy apology biology ecology energy strategy technology trilogy psychology zoology elegy effigy prodigy urgency vengeance pageant sergeant changeable knowledgeable indigenous homogeneous
    orangeade ledger badger plunger lounger scavenger avenger danger exchanger arrangement engagement judgement encouragement congestion gestation divergent emerging merging emergent refrigerator refrigerate legible illegible intelligible fugitive agitated agitate cogitate digit gist gibe giblets angina imagined vigil vigilant frigid tragically magically originate`),
  /* ge says zh */
  ge_zh: S('garage massage prestige sabotage camouflage mirage beige rouge collage entourage'),
  /* c before e, i, y that does not say s */
  ci_sh_no: S('calcium sociology frequency currency tendency emergency vacancy agency policy fancy society societies science sciences scientist scientific association associate associated pronunciation policies agencies'),
  sc_sh: S('conscience conscious consciousness subconscious luscious unconscious fascist'),
  c_no: S('cello concerto soccer celtic sceptic'),
  /* y in the middle */
  y_i: S(`gym gymnastics gymnasium system systematic mystery mysterious symbol symbolic crystal egypt egyptian syrup symptom lyrics rhythm myth mythical mythology syllable syllabus oxygen olympic olympics physics physical physically
    physician typical typically pyramid cylinder bicycle tricycle synonym antonym sympathy sympathetic hymn gypsy hypnotize syndrome syria sydney polymer platypus hysterical abyss cygnet lynx symmetry symmetrical cymbal`),
  y_eye: S('cycle recycle recycling motorcycle cyclone cyclist python nylon dynamite dynamic hyena hybrid typhoon hydrogen hydrant cyber tyrant hygiene psychology psychologist rhyme lying dying tying encyclopedia myself hyphen typist cypress asylum'),
  /* y at the end of a longer word that says I */
  y_end_i: S('testify july reply apply supply rely deny imply multiply butterfly firefly dragonfly identify justify qualify ally occupy satisfy terrify magnify nearby lullaby simplify clarify horrify certify verify notify modify specify classify beautify purify comply defy standby thereby hereby whereby gadfly'),
  /* i before nd or ld says its name; o before ld, ll, lt, st */
  wild_i: S('find kind mind blind child childhood childish wild wildlife mild behind remind reminder grind grinder bind rind hind mankind unkind humankind unwind rewind mastermind finder kindly blindfold pathfinder childlike childproof'),
  old_no: S('harold gerald arnold reynolds'),
  oll_o: S('roll poll toll troll scroll stroll control enroll swollen roller controller unroll payroll bolt colt jolt volt molt voltage dolt revolt thunderbolt droll knoll'),
  most: S('most post host ghost almost mostly postman poster postcard utmost hostess postpone postal outpost lamppost signpost ghostly'),
  /* al says aw */
  al_aw: S('salt salty bald false falsehood walnut halt malt falter exalt waltz scald alter alternate also always almost already although altogether alright almighty altar alternative asphalt cobalt basalt'),
  al_quiet: S('calm palm salmon calmly balm embalm almond'),
  l_quiet_o: S('folk yolk folks'),
  all_no: S('shall marshall'),
  /* after w or qu, a says o */
  wa: S('swan swap swat swamp swallow wander wallet waffle wasp squash squad squat quality quantity quarrel wand waddle wallaby qualify equality qualification squabble swab swallowed squander warrior warrant quarantine wad'),
  /* ar says er */
  ar_er: S(`secular cellular stellar singular unpopular irregular irregularly vascular angular modular jeopardy bipolar standardize nuclear linear sugar dollar calendar grammar popular popularity regular regularly similar similarly particular particularly standard solar polar lunar collar pillar cellar beggar burglar vinegar cedar familiar unfamiliar
    peculiar wizard lizard blizzard mustard custard leopard orchard forward forwards backward backwards awkward awkwardly upward upwards downward downwards afterward afterwards onward onwards inward outward homeward coward hazard hazardous scholar
    scholarship liar cheddar binocular binoculars muscular circular rectangular triangular spectacular molecular vulgar nectar mortar altar buzzard gizzard edward richard howard stewart scholar vineyard caterpillar oscar hangar straightforward eastward westward northward southward steward innards maynard haggard cougar dullard bernard stuart billiards`),
  w_or: S('worn sworn swordfish sword wore swore'),
  /* or says er */
  or_er: S(`corridor censorship sponsorship reformation unforgettable discomfort extraordinarily attorney forget forgot forgotten forgetful forgive forgave forgiven forgiveness comfort comfortable uncomfortable effort effortless information opportunity scissors motorcycle motorbike razorblade
    history factory memory victory theory ivory armory sensory advisory favor favorite color colorful armor harbor humor flavor honor labor neighbor neighborhood behavior tailor effortlessly savory motorist juniors
    decorate decoration decorator evaporate memorize temporary temporarily horizon original originally glamorous humorous vigorous elaborate collaborate collaboration laborer stubborn comforting`),
  or_end_or: S('metaphor for nor or tor decor labrador matador ecuador salvador abhor floor door poor boor moor outdoor indoor trapdoor therefor'),
  /* ore + -ed, -ing: or */
  ore: S('bore score store ignore explore restore adore snore chore core pore shore deplore implore'),
  /* or before a vowel: known to say or */
  or_v: S(`story storey glory category territory inventory mandatory orange forest foreign foreigner coral moral florist explorer boring flora majority minority priority authority historic historical
    tutorial memorial editorial oral orient oriental orientation porous notorious victorious florida gloria oriole rainforest storyteller storytelling storybook dictatorial aurora fluorescent glorious torrent tory lory outpouring deforestation forestry`),
  /* o says u */
  o_u: S(`monkey honey monday london color colorful company stomach dozen onion among amongst sponge comfort comfortable discover discovery recover recovery government govern governor compass wonderful shovel accompany something sometimes someone somebody somewhere somehow
    grandmother stepmother stepbrother brotherhood motherhood smother lovely glove lovable beloved covered become becoming income welcome handsome awesome troublesome lonesome wholesome outcome overcome son grandson somersault undone monthly frontier honeycomb honeybee slovenly lover above mongrel confront dove coming uncover undercover`),
  /* silent letters inside */
  h_quiet: S('ghost ghostly spaghetti ghetto rhyme rhythm rhino rhinoceros exhaust exhausted exhausting exhibit exhibition vehicle rhubarb rhetoric gherkin honorable hourly honestly hourglass silhouette ghastly'),
  t_quiet: S('castle whistle wrestle nestle rustle bustle hustle thistle bristle jostle gristle fasten glisten moisten christen soften mortgage ballet christmas'),
  p_quiet: S('receipt psychology psychologist psychological raspberry pneumonia pterodactyl psalm'),
  mb: S('climber plumber plumbing bomber'),
  mn: S('autumn column hymn solemn condemn'),
  d_quiet: S('handkerchief handsome'),
  /* x says gz */
  x_gz: S('exam exact exactly example exist existence existing exit exotic executive exhaust exhausted exhausting exhibit exhibition examine examination exert exempt exaggerate exaggeration exotically exuberant auxiliary'),
  /* ture and sure */
  ture_no: S('miniature mature immature premature'),
  sure_zh: S('treasure measure pleasure leisure closure exposure enclosure disclosure composure treasurer measurement displeasure'),
  /* long words: magic e works at the end of these endings, but not in the words of magic_no */
  magic_end: /(ate|ize|ise|yze|ide|ade|ake|ame|ape|ave|ane|ale|ase|ike|ime|ipe|ite|ire|oke|ole|ope|ose|ote|ode|obe|uce|ude|ume|une|use|ute|ube|ete|ene|eme|ese|ede|yle|ype)$/,
  magic_yes: S(`complete compete delete obsolete concrete invite excite unite ignite recite polite website satellite microbe telescope envelope antelope horoscope microscope promote devote remote anecdote antidote confuse excuse refuse accuse amuse abuse fuse defuse infuse recluse phrase chase erase database engage exhale inhale female upscale wholesale replace embrace disgrace misplace fireplace workplace birthplace marketplace fireplace commonplace surprise engage teenage backstage outrage rampage webpage homepage birdcage
    arrive survive revive archive beehive alive deprive advice device sacrifice entice suffice crocodile reptile profile textile meanwhile worthwhile juvenile hostile exile turnstile
    alone phone telephone microphone iphone smartphone headphone headphones postpone cyclone ozone cornerstone milestone gemstone backbone wishbone limestone flagstone rhinestone hailstone
    combine define decline online airline deadline pipeline headline outline sunshine moonshine valentine porcupine refine confine define combine divine outshine goldmine landmine recline incline grapevine skyline hotline timeline clementine canine underline byline punchline
    secure obscure endure manicure pure cure syndrome chrome skyrise schedule molecule ridicule overrule vestibule granule globule
    pancake cupcake cheesecake became overcame drove stove athlete concrete`),
  magic_no: S(`madame electorate consulate comrade intricate rationale sesame directorate indefinite have give live love come some done none gone one were are there where here eye move prove lose whose dove glove above olive active native office notice practice justice promise purchase
    surface palace necklace service favorite favourite opposite definite infinite granite exquisite composite minute police machine engine imagine examine determine medicine chocolate pirate private climate delicate accurate
    desperate fortunate unfortunate ultimate corporate intimate appropriate inappropriate legitimate adequate inadequate moderate passionate certificate immediate considerate affectionate senate temperate obstinate literate illiterate frigate karate subordinate
    village cabbage message damage garbage manage image package cottage sausage luggage courage average orange menace furnace genuine marine routine vaccine magazine sardine
    regime anime recipe purpose because fortune premise expertise treatise finale morale facade cafe octave lettuce misfortune
    elite petite suite unfortunate practise simile facsimile doctorate opiate surrogate inaccurate proximate disproportionate proportionate confederate illegitimate inanimate insensate compassionate hypocrite requisite prerequisite perquisite apposite respite epitome tamale kamikaze`),

  /* ---- chunks ---- */
  /* short words that take -er and -est: fast, faster, fastest */
  er_base: S(`teach farm play read sing help paint jump run swim speak lead keep sleep clean build tall fast slow small long short high low cold warm quick kind old young strong smart soft loud bright dark light
    great new near deep big hot sad thin fat wet rich sweet green hard full cool thick weak fresh win shop hop drive ride write make bake use late nice large close wide wise brave safe strange work own view print
    plant help fold roll climb wait walk talk drink eat fight fish hunt kick bank boil heat start hold think drum mix rule trace dance race skate explode wear bring catch`),
  /* first words of joined words, whose last e is quiet: home·land */
  first: S(`life home fire like time side wire stone bone whole some where there here care fore store score state states horse house space face race base line lime live love grape note rope nose snake bike
    skate smoke wave wide rule tape pipe flame pine lake game gate cheese goose mouse bridge edge spokes sales police cake bake`),
  /* words in chunks, a dot at each cut; one vowel sound in each chunk. PH.chunks cuts other words by their endings and
     letters, and shows nothing when it is not sure: to correct a word, write it here with its dots */
  chunks: (() => { const m = new Map(); CHUNKS.split(/\s+/).forEach(x => { if (x) m.set(x.replace(/\./g, ''), x.split('.')); }); return m; })()
};
})();
