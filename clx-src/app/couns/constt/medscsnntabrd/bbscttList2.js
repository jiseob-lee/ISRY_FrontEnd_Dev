/************************************************
 * @파일명 : bbscttList.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 5. 9. 오전 10:09:21
 * @수정로그 : 
 * [일자, 수정자] 내용 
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
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            console.log("NUM ::::::::::::" + app.lookup("dsBoardList").getValue("NUM"));
            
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
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {String} pbIsSave 저장여부(재조회)
 */
function selectMdiItem(pnItemId, pbIsSave) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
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
    
    // 임베디드앱
    var vcEmbDtl = app.lookup("embDtl");
    
    var voDsBoardList = app.lookup("dsBoardList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    if (psType == "BRDCREATE") { // 신규
        voDmDtlParam.setValue("NUM", 1);
        
    } else {
        voDmDtlParam.build(voDsBoardList.getRowData(vnRowIdx));
        console.log("voDmDtlParam ::: " + voDmDtlParam.getDatas().NUM);
        console.log("voDmDtlParam.BBSCTT_ESNTAL_NO ::: " + voDmDtlParam.getDatas().BBSCTT_ESNTAL_NO);
        console.log("voDmDtlParam ::: " + voDmDtlParam.getDatas().BBSCTT_TYPE_SE_CD);
        console.log("voDmDtlParam.RETE_ESNTAL_NO ::: " + voDmDtlParam.getDatas().RETE_ESNTAL_NO);
        
//        if (voDmDtlParam.getValue("NUM") == 1) {
//            psType = "BRDREAD";
//        } else if (voDmDtlParam.getValue("NUM") == 2) {
//            psType = "RESREAD";
//        }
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

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
//    app.lookup("dmTime").setValue("startDate", moment().format("YYYY0301"));
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMM01"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("cmnWrtDt").redraw();
    util.Submit.send(app, "subOnLoad", function() {
        app.lookup("cmb1").selectItem(0);
        
        var dmSearchParam = app.lookup("dmSearchParam");
        var userName = userInfo["USER_NM"];
        var userGroupAuthrt = userInfo["GROUP_AUTHRT_SE_CD"];
        
        // 그룹권한구분코드 340(기관-담당자)
        if (userGroupAuthrt == "340") {
            dmSearchParam.setValue("CONSTT_NM_ENCPT", userName);
        }
        
        doList();
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb14SelectionChange(e){
    var cmb14 = e.control;
    var vaNewSelt = e.newSelection;
    var vsNewVal = vaNewSelt[0].value;
    
    selectProbmSection(vsNewVal, "PROBM_STTS_LCLAS_SE_CD");
}

/**
 * 문제상태 분류코드 상위분류 선택에 따른 하위 분류 세팅 
 * @param {Number} vsNewVal 선택한 분류콤보박스 value
 * @param {String} codeId 선택한 분류 공통코드 아이디
    PROBM_STTS_LCLAS_SE_CD 문제상태대분류
    PROBM_STTS_MLSFC_SE_CD 문제상태중분류
 */
function selectProbmSection(vsNewVal, CodeId) {
    
    // 문제상태 중분류 콤보박스
    var vcCmbProbmLv2 = app.lookup("cmb16");

    if (CodeId == "PROBM_STTS_LCLAS_SE_CD") {
        
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv2.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        
        // 대분류 변경시 하위 콤보 초기화
        vcCmbProbmLv2.putValue("");

    }
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    var btnSearch = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert(e) {
    var comBtnGrid1 = e.control;
    setDtlType("BRDCREATE");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdBoardListRowDblclick(e) {
    var grdBoardList = e.control;
    
    var voDsBoardList = app.lookup("dsBoardList");
    
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");

    // num 값 ▷ '1' : 게시글(원글) / '2' : 답글
    var num = voDsBoardList.getValue(vnRowIdx, "NUM");
    console.log("num의 값은 ? " + num);
    
    // 현재 시점에서는 의미가 없음. Why? 게시글로 들어가든 답글로 들어가든 보여지는 화면이 똑같기 때문이다. - 2023.04.05
    /*
     * if (num == 1) {
     *     setDtlType("BRDREAD");
     * } else {
     *     setDtlType("RESREAD");
     * }
     */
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
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e) {
    var comBtnSearch1 = e.control;
    util.DataMap.reset(app, "dmSearchParam");
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMM01"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    doList();
}

exports.evdyDscsnList = evdyDscsnList;
/*
 * 관리자 - 일일상담배정표에서 글번호의 click 이벤트 발생 시 호출 되는 함수
 * 작성자 : Jeong.Won.Je
 */
function evdyDscsnList(param) {
    
    // 일일상담 배정표에서 받아온 파라미터 와 고정 값
    var boardNo = param.BoardSecNo;
    var BoardEtcType = param.BoardEtcType;
    var psType = "READ";
    
    var vcEmbDtl = app.lookup("embDtl");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    // 상세화면에 넘길 파라미터
    voDmDtlParam.setValue("BBSCTT_ESNTAL_NO", boardNo);
    voDmDtlParam.setValue("BBSCTT_TYPE_SE_CD", BoardEtcType);
    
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
