/************************************************
 * @파일명 : bbsEpilogoList.js
 * @프로그램명 :  
 * @작성자 : KIM MYEONGHEE
 * @작성일자: 2022. 4. 27. 오후 1:39:28
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : KIM MYEONGHEE
 * - 디자인 : lee.sangtek 2022-06-08
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var oUserId3 = "";

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();
//=================================================================================
// [Function]
//================================================================================= 

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    if (pnItemId == 1) {
        doList();
    }
}
exports.selectMdiItem = selectMdiItem;

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMM01"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("grpSearch").redraw();
    
    app.lookup("cmb1").value = "0";
    
    util.Submit.send(app, "subOnLoad", function() {
        
        console.log("dmUser111 ::::::::::::" + app.lookup("dmUser").getValue("oUserRoleCd"));
        console.log("dmUser222 ::::::::::::" + app.lookup("dmUser").getValue("oUserNM"));
        console.log("dmUser333 ::::::::::::" + app.lookup("dmUser").getValue("oUserId"));
        
        var dmSearchParam = app.lookup("dmSearch");
        var userName = userInfo["USER_NM"];
        var userGroupAuthrt = userInfo["GROUP_AUTHRT_SE_CD"];
        
        // 그룹권한구분코드 340(기관-담당자)
        if (userGroupAuthrt == "340")
            dmSearchParam.setValue("CONSTT_NM_ENCPT", userName);
        
        doList();
    });
    
    //    app.lookup("ipbBbscttEsntalNo").inputFilter = "[0-9]";
    //    doList();
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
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

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    var btnSearch = e.control;
    
    // 조회 버튼을 클릭한 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e) {
    var btnReset = e.control;
    
    app.lookup("dmSearch").reset();
    doList();
}

/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    setDtlType("BORDCREATE");
}

/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 */
function setDtlType(psType) {
    var vcEmbDtl = app.lookup("embDtl");
    var voDsBoardList = app.lookup("dsBoardList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    if (psType == "CREATE") { // 신규
        console.log("등록1");
        voDmDtlParam.setValue("NUM", 1);
        var voUserNm = util.Auth.getUserInfo(app, "USER_NM");
        voDmDtlParam.setValue("BBSCTT_TYPE_SE_CD", '12');
        voDmDtlParam.setValue("WRTR_NM_ENCPT", voUserNm);
        //        voDmDtlParam.setValue("FRST_REG_DT", util.DataMap.getValue(app, "dmTime", "strToday"));
        //        voDmDtlParam.setValue("BRTH_YMD", util.DataMap.getValue(app, "dmTime", "loginBir"));
        //        voDmDtlParam.setValue("SXDC_SE_CD", util.DataMap.getValue(app, "dmTime", "loginGen"));
        //        voDmDtlParam.setValue("CNTN_IP_ADDR", util.DataMap.getValue(app, "dmTime", "loginIp"));
        //        voDmDtlParam.setValue("EML_ADDR_ENCPT", util.DataMap.getValue(app, "dmTime", "loginEmail"));
        //        voDmDtlParam.setValue("MBL_TELNO_ENCPT", util.DataMap.getValue(app, "dmTime", "loginPhon"))
        
    } else if (psType == "BORDREAD") {
        console.log("boardread");
        var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
        voDmDtlParam.setValue("BBSCTT_ESNTAL_NO", voDsBoardList.getValue(vnRowIdx, "BBSCTT_ESNTAL_NO"));
        voDmDtlParam.setValue("BBSCTT_TYPE_SE_CD", voDsBoardList.getValue(vnRowIdx, "BBSCTT_TYPE_SE_CD"));
        voDmDtlParam.setValue("NUM", voDsBoardList.getValue(vnRowIdx, "NUM"));
        //        voDmDtlParam.setValue("CNTN_IP_ADDR", util.DataMap.getValue(app, "dmTime", "loginIp"));
        
    } else if (psType == "READ") {
        var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
        voDmDtlParam.setValue("BBSCTT_ESNTAL_NO", voDsBoardList.getValue(vnRowIdx, "BBSCTT_ESNTAL_NO"));
        voDmDtlParam.setValue("BBSCTT_TYPE_SE_CD", voDsBoardList.getValue(vnRowIdx, "BBSCTT_TYPE_SE_CD"));
        voDmDtlParam.setValue("RETE_ESNTAL_NO", voDsBoardList.getValue(vnRowIdx, "RETE_ESNTAL_NO"));
        voDmDtlParam.setValue("NUM", voDsBoardList.getValue(vnRowIdx, "NUM"));
        
    }
    // 상세화면의 함수를 호출하여 데이터 전달
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        if (voEmbApp.hasAppMethod("setDtlData")) {
            voEmbApp.callAppMethod("setDtlData", psType, voDmDtlParam.getDatas());
        }
    });
    
    // 게시판 작성 탭 이동
    selectMdiItem(2);
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e) {
    var comPageIndex1 = e.control;
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    var btnSearch = e.control;
    
    app.lookup("dmSearch").clear();
    app.lookup("dmPage").setValue("pageNo", 1);
    doList();
}

/*
 * 그리드에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
function onGrdBoardListDblclick(e){
    var grdBoardList = e.control;
    
    var rowIdx = util.Grid.getIndex(app, "grdBoardList");
    var voDsBoardList = app.lookup("dsBoardList");
    var num = voDsBoardList.getValue(rowIdx, "NUM");
    
    if(num == 1){
        console.log("num::"+num);
        setDtlType("BORDREAD");        
    }else{
        console.log("num::"+num);
        setDtlType("RPLYREAD");
    }
}
 */

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdBoardListRowDblclick(e) {
    var grdBoardList = e.control;
    
    var rowIdx = util.Grid.getIndex(app, "grdBoardList");
    var voDsBoardList = app.lookup("dsBoardList");
    var num = voDsBoardList.getValue(rowIdx, "NUM");
    
    //    console.log("rowIdx   ::::::::::::: " + rowIdx);
    //    console.log("num   ::::::::::::: " + num);
    setDtlType("READ");
    //    if(num == 1){
    //        console.log("num::"+num);
    //        setDtlType("BORDREAD");        
    //    }else{
    //        console.log("num::"+num);
    //        setDtlType("RPLYREAD");
    //    }
}