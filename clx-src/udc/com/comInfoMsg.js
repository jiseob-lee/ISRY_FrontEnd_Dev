/************************************************
 * comFormTitle.js
 * Created at 2022. 1. 12. 오후 4:05:43.
 *
 * @author You Minsang
 ************************************************/

//공통 유틸(Util) 클래스
var util = createCommonUtil();

function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var vbIsMultiRow = app.getAppProperty("isMultiRow");
    var vsInfoType = app.getAppProperty("InfoType");
    
    var vcGrpInfo = app.lookup("grpInfo");
    
    if (vbIsMultiRow) {
        vcGrpInfo.style.setClasses("info-msg", "multi-row");
        
        vcGrpInfo.getLayout().setColumnVisible(1, true);
    } else {
        
        if (vsInfoType == "warning") {
            vcGrpInfo.style.setClasses("info-msg", "warning");
        } else {
            vcGrpInfo.style.setClasses("info-msg", "info");
        }
        
        vcGrpInfo.getLayout().setColumnVisible(1, false);
    }
}