/************************************************
 * @파일명 : BbssimList.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 4. 27. 오후 4:13:06
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Cha.Yoon.Hee
 * - 디자인 : lee.sangtek 2022-06-09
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
 * @param {Boolean} pbReSearchYn 재조회 여부
 */
/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {Boolean} pbReSearchYn 재조회 여부
 */
function selectMdiItem(pnItemId, pbIsSave) {
    
    //    var voRowData = app.lookup("grdBoardList").getSelectedRow().getRowData();
    //    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    //    if (pnItemId == 1 && pbIsSave) {
    if (pnItemId == 1) {
        doList("save");
    }
}
exports.selectMdiItem = selectMdiItem;

/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 */
function setDtlType(psType) {
    
    var vcEmbDtl = app.lookup("embDtl");
    var voDsBoardList = app.lookup("dsBoardList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    voDmDtlParam.setValue("BBSCTT_ESNTAL_NO", voDsBoardList.getValue(vnRowIdx, "BBSCTT_ESNTAL_NO"))
    voDmDtlParam.setValue("BBSCTT_TYPE_SE_CD", voDsBoardList.getValue(vnRowIdx, "BBSCTT_TYPE_SE_CD"))
    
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

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    if (app.lookup("dmSearchParam").getValue("PROBM_STTS_REG") == null || app.lookup("dmSearchParam").getValue("PROBM_STTS_REG") == "") {
        app.lookup("dmSearchParam").setValue("PROBM_STTS_REG", "false");
    }
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        
        var userNm = util.Auth.getUserInfo(app, "USER_NM");
        console.log("userNm :::::::::::::::::::: " + userNm);
        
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
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch2Clear(e) {
    var comBtnSearch2 = e.control;
    util.DataMap.reset(app, "dmSearchParam");
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMM01"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    //    util.DataMap.reset(app, "dmTime");
    
    app.lookup("dmSearchParam").setValue("BBSCTT_TYPE_SE_CD", "02"); // 02:솔로봇채팅(댓글)
    app.lookup("dmSearchParam").setValue("brdReYn", "0");
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch2Search(e) {
    var comBtnSearch2 = e.control;
    doList();
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMM01"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("grpSearch").redraw();
    
    util.Submit.send(app, "subOnLoad", function() {
        
        console.log("dsBbscttTypeSeCd :::::: " + app.lookup("dsBbscttTypeSeCd").getValue(0, "CMMNS_CD_VALUE"));
        app.lookup("dmSearchParam").setValue("BBSCTT_TYPE_SE_CD", "02"); // 02:솔로봇채팅(댓글)        
        app.lookup("dmSearchParam").setValue("brdReYn", "0");
        
        var dmSearchParam = app.lookup("dmSearchParam");
        var userName = userInfo["USER_NM"];
        var userGroupAuthrt = userInfo["GROUP_AUTHRT_SE_CD"];
        
        // 그룹권한구분코드 340(기관-담당자)
        if (userGroupAuthrt == "340")
            dmSearchParam.setValue("CONSTT_NM_ENCPT", userName);
        
        util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdBoardListRowDblclick(e) {
    var grdBoardList = e.control;
    
    var grdBoardList = e.control;
    setDtlType("READ");
    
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
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e) {
    var rdb1 = e.control;
    
    var selectedType = rdb1.value;
    
    var vcEtcGrid = app.lookup("grdBoardList");
    
    if (selectedType == "03") {
        vcEtcGrid.columnVisible(10, true);
        vcEtcGrid.columnVisible(11, true);
    } else {
        vcEtcGrid.columnVisible(10, false);
        vcEtcGrid.columnVisible(11, false);
    }
    
    doList();
}

exports.evdyDscsnList = evdyDscsnList;
/*
 * 관리자 - 일일상담배정표에서 글번호의 click 이벤트 발생 시 호출 되는 함수
 * 작성자 : Jeong.Won.Je
 */
function evdyDscsnList(param) {
    
    // 일일상담 배정표에서 받아온 파라미터 와 고정 값
    var boardNo = param.BoardEtcNo;
    var boardType = param.BoardEtcType;
    var psType = "BRDREAD";
    var Num = "1";
    
    var vcEmbDtl = app.lookup("embDtl");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    // 상세화면에 넘길 파라미터
    voDmDtlParam.setValue("BBSCTT_ESNTAL_NO", boardNo);
    voDmDtlParam.setValue("BBSCTT_TYPE_SE_CD", boardType);
    //    voDmDtlParam.setValue("NUM", Num);
    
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