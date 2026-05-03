/************************************************
 * @파일명 : youthLifeRecode2Detail.clx
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 5. 23. 오후 3:37:32
 * @수정로그 : 
 * [일자, 수정자] 내용
 - 수정 : 2022. 6. 21. Cha.Yoon.Hee
 - 수정 : 2022. 7. 14. Lee.Seung.Yeon
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sCaseMngNo    = null;
var sCaseMngOrdno = null;

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //1. 데이터 맵, 데이터 셋 항목 초기화
    util.DataMap.clear(app, "dmSearch");

    util.DataSet.clear(app, "dsCertiList");
    util.DataSet.clear(app, "dsCreativeList");
    util.DataSet.clear(app, "dsSchulwList");

    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue("CASE_MNG_NO"   , sCaseMngNo);
    voDsMap.setValue("CASE_MNG_ODRNO", sCaseMngOrdno);

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            util.Control.redraw(app, "grp13");
            util.Control.redraw(app, "grp14");
            util.Control.redraw(app, "grp15");

            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }            
        }
    });
}

/**
 * 조회조건 설정
 * @param args1 - 청소년생활기록부관리 화면에서 더블클릭시 선택된 ROW DATA 
 */
function doLoadStart(args1){

    sCaseMngNo    = args1.INDV_DSCSN_REQSTD_NO;
    sCaseMngOrdno = args1.CASE_MNG_ODRNO;
}
exports.doLoadStart = doLoadStart;

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var obj = e.control;    

    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {

        doList();
    });    
}

/*
 * "등록" 버튼(btnAddCerti)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddCertiClick(e){

    var btnAddCerti = e.control;

    var arr = [];

    var initValue = {
         type         : "CREATE"
       , caseMngNo    : sCaseMngNo
       , caseMngOrdno : sCaseMngOrdno
       , selectData   : arr
    }

    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeCertiPopup", "자격증 및 인증 취득상황 등록", 700, 400,  function( /*cpr.events.CUIEvent*/ e) {

         /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;

        var returnValue = dialog.returnValue;

        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete == "Y"){
                doList("save");
            }
        }

    }, initValue);
}

/*
 * "수정" 버튼(btnMdfcnCerti)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnMdfcnCertiClick(e){

    var btnMdfcnCerti = e.control;

    var objGrd    = app.lookup("grdCertiList");
    var vnRowData = objGrd.getSelectedRow().getRowData();

    var arr = [];
    arr.push(vnRowData);

    var initValue = {
         type         : "MODIFY"
       , caseMngNo    : sCaseMngNo
       , caseMngOrdno : sCaseMngOrdno
       , selectData   : arr
    }
    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeCertiPopup", "자격증 및 인증 취득상황 수정", 700, 400, function( /*cpr.events.CUIEvent*/ e) {

        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;

        var returnValue = dialog.returnValue;

        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete == "Y"){
                doList("save");
            }
        }

    }, initValue);    
}

/*
 * "삭제" 버튼(btnDelCerti)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDelCertiClick(e){

    var btnDelCerti = e.control;

    // 1. 삭제조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmCertiInfo");

    // 2. 삭제대상 ROW DATA 셋팅
    var voDsMap = app.lookup("dmCertiInfo");

    var objGrd    = app.lookup("grdCertiList");
    var vnRowData = objGrd.getSelectedRow().getRowData();
    if(vnRowData != null) {

        util.Msg.confirm(app, "CRM-M016", "선택한 자격증 및 인증 취득상황", function() {
            voDsMap.setValue("TYPE"          , "DELETE");
            voDsMap.setValue("CASE_MNG_NO"   , vnRowData.CASE_MNG_NO);
            voDsMap.setValue("CASE_MNG_ODRNO", vnRowData.CASE_MNG_ODRNO);
            voDsMap.setValue("INDEX_SN"      , vnRowData.INDEX_SN);

            util.Submit.send(app, "subCertiSave", function(pbSuccess) {
                if(pbSuccess) {

                    doList("save");
                }
            });
        });
    }
}

/*
 * "등록" 버튼(btnAddCreative)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddCreativeClick(e){
    
    var btnAddCreative = e.control;
    
    var arr = [];

    var initValue = {
         type         : "CREATE"
       , caseMngNo    : sCaseMngNo
       , caseMngOrdno : sCaseMngOrdno
       , selectData   : arr
    }

    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeCreativePopup", "창의적 체험 활동 상황 등록", 700, 400,  function( /*cpr.events.CUIEvent*/ e) {

         /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;

        var returnValue = dialog.returnValue;

        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete == "Y"){
                doList("save");
            }
        }

    }, initValue);
    
}

/*
 * "수정" 버튼(btnMdfcnCreative)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnMdfcnCreativeClick(e){

    var btnMdfcnCreative = e.control;

    var objGrd    = app.lookup("grdCreativeList");
    var vnRowData = objGrd.getSelectedRow().getRowData();

    var arr = [];
    arr.push(vnRowData);

    var initValue = {
         type         : "MODIFY"
       , caseMngNo    : sCaseMngNo
       , caseMngOrdno : sCaseMngOrdno
       , selectData   : arr
    }

    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeCreativePopup", "창의적 체험 활동 상황 수정", 700, 400, function( /*cpr.events.CUIEvent*/ e) {

        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;

        var returnValue = dialog.returnValue;

        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete == "Y"){
                doList("save");
            }
        }

    }, initValue);
    
}

/*
 * "삭제" 버튼(btnDelCreative)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDelCreativeClick(e){
    
    var btnDelCreative = e.control;
    
    // 1. 삭제조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmCreativeInfo");

    // 2. 삭제대상 ROW DATA 셋팅
    var voDsMap = app.lookup("dmCreativeInfo");

    var objGrd    = app.lookup("grdCreativeList");
    var vnRowData = objGrd.getSelectedRow().getRowData();
    if(vnRowData != null) {

        util.Msg.confirm(app, "CRM-M016", "선택한 창의적 체험 활동 상황", function() {
            voDsMap.setValue("TYPE"          , "DELETE");
            voDsMap.setValue("CASE_MNG_NO"   , vnRowData.CASE_MNG_NO);
            voDsMap.setValue("CASE_MNG_ODRNO", vnRowData.CASE_MNG_ODRNO);
            voDsMap.setValue("INDEX_SN"      , vnRowData.INDEX_SN);

            util.Submit.send(app, "subCreativeSave", function(pbSuccess) {
                if(pbSuccess) {

                    doList("save");
                }
            });
        });
    }
}

/*
 * "등록" 버튼(btnAddSchulw)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddSchulwClick(e){

    var btnAddSchulw = e.control;

    var arr = [];

    var initValue = {
         type         : "CREATE"
       , caseMngNo    : sCaseMngNo
       , caseMngOrdno : sCaseMngOrdno
       , selectData   : arr
    }

    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeSchoolworkPopup", "학업노력상황 등록", 700, 400, function( /*cpr.events.CUIEvent*/ e) {

         /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;

        var returnValue = dialog.returnValue;

        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete == "Y"){
                doList("save");
            }
        }

    }, initValue);
}

/*
 * "수정" 버튼(btnMdfcnSchulw)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnMdfcnSchulwClick(e){
    
    var btnMdfcnSchulw = e.control;
    
    var objGrd    = app.lookup("grdSchulwList");
    var vnRowData = objGrd.getSelectedRow().getRowData();

    var arr = [];
    arr.push(vnRowData);

    var initValue = {
         type         : "MODIFY"
       , caseMngNo    : sCaseMngNo
       , caseMngOrdno : sCaseMngOrdno
       , selectData   : arr
    }

    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeSchoolworkPopup", "학업노력상황 수정", 700, 400, function( /*cpr.events.CUIEvent*/ e) {

        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;

        var returnValue = dialog.returnValue;

        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete == "Y"){
                doList("save");
            }
        }

    }, initValue);
}

/*
 * "삭제" 버튼(btnDelSchulw)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDelSchulwClick(e){

    var btnDelSchulw = e.control;

    // 1. 삭제조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSchulwInfo");

    // 2. 삭제대상 ROW DATA 셋팅
    var voDsMap = app.lookup("dmSchulwInfo");

    var objGrd    = app.lookup("grdSchulwList");
    var vnRowData = objGrd.getSelectedRow().getRowData();
    if(vnRowData != null) {

        util.Msg.confirm(app, "CRM-M016", "선택한 학업 노력 상황", function() {
            voDsMap.setValue("TYPE"          , "DELETE");
            voDsMap.setValue("CASE_MNG_NO"   , vnRowData.CASE_MNG_NO);
            voDsMap.setValue("CASE_MNG_ODRNO", vnRowData.CASE_MNG_ODRNO);
            voDsMap.setValue("INDEX_SN"      , vnRowData.INDEX_SN);

            util.Submit.send(app, "subSchulwSave", function(pbSuccess) {
                if(pbSuccess) {

                    doList("save");
                }
            });
        });
    }
}

function setReadonly(){
    util.Control.setReadOnly(app, true, ["grp13", "grp14", "grp15"]);
    util.Control.setVisible(app, false, ["btnAddCerti", "btnAddCreative", "btnAddSchulw"]);
}
exports.setReadonly = setReadonly;

/*
 * "등록" 버튼(btnAddr8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddr8Click(e){
    
    var btnAddr8 = e.control;
    
    var arr = [];

    var initValue = {
         type         : "CREATE"
       , caseMngNo    : sCaseMngNo
       , caseMngOrdno : sCaseMngOrdno
       , selectData   : arr
    }

    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeVolunteerPopup", "봉사활동상황 등록", 700, 400, function(e) {

         /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;

        var returnValue = dialog.returnValue;

        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete == "Y"){
                doList("save");
            }
        }

    }, initValue);
}

/*
 * "수정" 버튼(btn18)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn18Click(e){
    
    var btn18 = e.control;
    
    var objGrd    = app.lookup("grd7");

    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);

    var initValue = {
         type         : "MODIFY"
       , caseMngNo    : sCaseMngNo
       , caseMngOrdno : sCaseMngOrdno
       , selectData   : arr
    }
    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeVolunteerPopup", "봉사활동상황 수정", 700, 400, function(e) {

        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;

        var returnValue = dialog.returnValue;

        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete == "Y"){
                doList("save");
            }
        }

    }, initValue);
    
}

/*
 * "삭제" 버튼(btn23)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn23Click(e){
    
    var btn23 = e.control;

    // 1. 삭제조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSaveSvcb");

    // 2. 삭제대상 ROW DATA 셋팅
    var objGrd    = app.lookup("grd7");
    var vnRowData = objGrd.getSelectedRow().getRowData();

    var voDsMap = app.lookup("dmSaveSvcb");
    if(vnRowData != null) {

        util.Msg.confirm(app, "CRM-M016", "봉사활동상황", function() {
            voDsMap.setValue("TYPE"          , "DELETE");
            voDsMap.setValue("CASE_MNG_NO"   , vnRowData.CASE_MNG_NO);
            voDsMap.setValue("CASE_MNG_ODRNO", vnRowData.CASE_MNG_ODRNO);
            voDsMap.setValue("INDEX_SN"      , vnRowData.INDEX_SN);

            util.Submit.send(app, "subSaveSvcb", function(pbSuccess) {
                if(pbSuccess) {

                    doList("save");
                }
            });
        });
    }
}
