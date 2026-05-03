/************************************************
 * @파일명 : srvyCn.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2022. 10. 25. 오전 10:22:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var selectedTabIndex = 0;

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            setTabData();
            
            util.Control.redraw(app, "grp2");
            util.Control.redraw(app, "grp4");
        }
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 * @param {any} poData 데이터
 */
function setDtlData(poData) {
    var voDmParam = app.lookup("dmParam");
    var mdi = app.lookup("mdi1");
    
    voDmParam.clear();
    voDmParam.build(poData);
    
    mdi.setSelectedTabItem(mdi.getTabItemByID(1));
    
    if (userInfo["UNT_TASKWK"] == "U08")
        mdi.getItemByName("AnlsCn").visible = false;
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            doList();
        }
    });
}
exports.setDtlData = setDtlData;

function setTabData() {
    
    var embapp1 = app.lookup("embapp1");
    var initValue1 = {
        "QUSTNB_MNG_NO": app.lookup("dsSrvyRspnsInfo").getValue(0, "QUSTNB_MNG_NO"),
        "QUSTNB_TMPT_MNG_NO": app.lookup("dsSrvyRspnsInfo").getValue(0, "QUSTNB_TMPT_MNG_NO"),
        "UNT_TASKWK_SE_CD": util.Auth.getUserInfo(app, "UNT_TASKWK"),
        "SXDC_SE_CD": app.lookup("dsTrprInfo").getValue(0, "SXDC_SE_CD"),
        "USER_ID": util.Auth.getUserInfo(app, "USER_ID"),
        "MNGR_YN": "Y"
    };
    
    if (embapp1.hasAppMethod("setTabData")) {
        embapp1.callAppMethod("setTabData", initValue1);
    }
    var embapp2 = app.lookup("embapp2");
    var initValue2 = app.lookup("dmParam").getDatas();
    embapp2.ready(function() {
        if (embapp2.hasAppMethod("setTabData")) {
            embapp2.callAppMethod("setTabData", initValue2);
        }
    });
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    var voHostApp = app.getHostAppInstance();
    var mdi = app.lookup("mdi1");
    var embapp1 = app.lookup("embapp1");
    
    if (embapp1.hasAppMethod("clearData")) {
        embapp1.callAppMethod("clearData");
    }
    
    app.getContainer().scrollTo(0, 0);
    if (voHostApp.hasAppMethod("selectMdiItem"))
        voHostApp.callAppMethod("selectMdiItem", 1);
}