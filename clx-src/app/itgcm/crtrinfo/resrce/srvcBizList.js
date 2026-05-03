/************************************************
 * @파일명 : oneGridFreeForm.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 1. 5. 오후 3:16:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util          = createCommonUtil();
var vsSysMenuNo   = app.getRootAppInstance().lookup("cmbUserWork").value;   // 시스템메뉴번호
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYY");      // 오늘일자(YYYY)

var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");   // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무

var msCrudType    = "READ"; // step에 따른 탭 상태

/* 그룹권한*/
var grpAuthSeCd   = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");        //그룹권한구분코드
var authrtSeCd    = util.Auth.getUserInfo(app, "AUTHRT_SE_CD");              //권한구분코드

/* 버튼권한 제어*/
var inqUseYn = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN");     //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var dtlUseYn = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN"); //상세조회버튼사용여부
var mngUseYn = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN");    //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var regUseYn = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN");    //등록버튼사용여부
var mdfUseYn = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN");  //수정버튼사용여부
var delUseYn = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN");    //삭제버튼사용여부

/* 버튼*/
var boInqUser = true;   /* 목록*/
var boDtlUser = true;   /* 상세*/
var boMngUser = true;   /* 관리*/
var boReqUser = true;   /* 저장*/
var boMdfUser = true;   /* 수정*/
var boDelUser = true;   /* 삭제*/
var btnUseVal = {};
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
//    console.log("doList 함수 실행");
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 저장 서브미션 호출
 */
function doSave() {

    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdList", "MSG")) return false;

    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdList")) return false;

    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

/**
 * 조회 기능 처리
 */
function search() {

    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;

    doList();
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {

    var VoDsServiceMainList = app.lookup("dsServiceMainList");
    var VnRowIdx = util.Grid.getIndex(app, "grdList");
    var vnRowData = VoDsServiceMainList.getRowData(VnRowIdx);

    if (psType == "READ") {

        util.Control.setReadOnly(app, true, "grdList");

    } else {

        if (psType == "CREATE") {
//            app.lookup("dmParam").clear();

        }

        util.Control.setReadOnly(app, false, "grpList");

    }
}

/** 권한그룹코드 화면버튼 권한
 * @param {cpr.core.AppInstance} app 앱인스턴스 (필수)
 * @param {String} paInsertBtnId 등록버튼ID
 * @param {String} paUpdateBtnId 수정버튼ID
 * @param {String} paDeleteBtnId 삭제버튼ID
 * @param {String} paSaveBtnId   저장버튼ID
 */
function setUserBtnAuth(app, paInsertBtnId, paUpdateBtnId, paDeleteBtnId, paSaveBtnId){
        
    /* 2023-02-21 YOO.CHI.HOON 버튼권한 최종*/
    boInqUser = (inqUseYn == 'Y' ? true : false);
    boDtlUser = (dtlUseYn == 'Y' ? true : false);
    boMngUser = (mngUseYn == 'Y' ? true : false);
    boReqUser = (regUseYn == 'Y' ? true : false);
    boMdfUser = (mdfUseYn == 'Y' ? true : false);
    boDelUser = (delUseYn == 'Y' ? true : false);
        
     btnUseVal = {
                "INQ_BUTTON_USE_YN"     : inqUseYn,   /* 목록*/
                "DTL_INQ_BUTTON_USE_YN" : dtlUseYn,   /* 상세*/
                "MNG_BUTTON_USE_YN"     : mngUseYn,   /* 관리*/
                "REG_BUTTON_USE_YN"     : regUseYn,   /* 저장*/
                "MDFCN_BUTTON_USE_YN"   : mdfUseYn,   /* 수정*/
                "DEL_BUTTON_USE_YN"     : delUseYn    /* 삭제*/
                };          

    paInsertBtnId != null ? paInsertBtnId : null;
    paUpdateBtnId != null ? paUpdateBtnId : null;
    paDeleteBtnId != null ? paDeleteBtnId : null;
    paSaveBtnId   != null ? paSaveBtnId   : null;
    
    /* 등록*/
    if (! ValueUtil.isNull(paInsertBtnId)) {
        if (! boReqUser) util.Control.setVisible(app, false, paInsertBtnId);
    }
    /* 저장*/
    if (! ValueUtil.isNull(paSaveBtnId)) {
        if (! boReqUser) util.Control.setVisible(app, false, paSaveBtnId);
    }
    /* 수정*/
    if (! ValueUtil.isNull(paUpdateBtnId)) {
        if (! boMdfUser) util.Control.setVisible(app, false, paUpdateBtnId);
    }
    /* 삭제*/
    if (! ValueUtil.isNull(paDeleteBtnId)) {
        if (! boDelUser) util.Control.setVisible(app, false, paDeleteBtnId);
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    setUserBtnAuth(app, "btn4", null, null, null);    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var VoDsMap = app.lookup("dmSearch");
    VoDsMap.setValue("BIZ_YR"          , vsToday);
    VoDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);
    VoDsMap.setValue("USE_YN", "Y");

    util.Submit.send(app, "subOnload", function(pbSuccess) {

        if (pbSuccess) {

            setDtlCrud("READ");

            // 조회 버튼 클릭                       
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {

    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM", search)) return false;

    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;

    console.log("doList호출");
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {

    var VoDsMap = app.lookup("dmSearch");

    VoDsMap.reset();

    util.Control.redraw(app, "grpSearch");
    util.DataSet.clear(app, "dsServiceMainList");
    VoDsMap.setValue("BIZ_YR"          , vsToday);
    VoDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);

}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick( /* cpr.events.CGridMouseEvent */ e) {
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    var vnRowData = grdList.getSelectedRow().getRowData();
    var detailUrl     = "app/itgcm/crtrinfo/resrce/srvcBizInsert";
    var detailTitle   = "사업 상세";

    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData,
                    "rtnVal" : function(){
                        doList();
                    },
                    "btnUseYn" : btnUseVal
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data": vnRowData,
                "rtnVal" : function(){
                    doList();
                },
                "btnUseYn" : btnUseVal
            });
        }
    });
}

/*
 * "자원제공서비스관리 등록" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;

    util.openMainMenu(app, "app/itgcm/crtrinfo/resrce/srvcBizInsert", "사업 등록", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE",
                    "btnUseYn" : btnUseVal
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE",
                "btnUseYn" : btnUseVal
            });
        }
    });
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){

    var group = e.control;

    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onBtnSearchSearch();
    }    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}


