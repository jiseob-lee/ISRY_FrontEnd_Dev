/************************************************
 * @파일명 : bbsoutList.js
 * @프로그램명 :  
 * @작성자 : KIM MYEONGHEE
 * @작성일자: 2022. 4. 18. 오후 4:53:33
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - 디자인: KIM MYEONGHEE
 * - 디자인 : lee.sangtek 2022-06-10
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
            console.log("see : ", app.lookup("dsBoardList").getRowDataRanged())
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
 */
function selectMdiItem(pnItemId) {
    console.log("?? ", pnItemId)
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    if (pnItemId == 1) {
        console.log("dOlist")
        doList();
        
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
    //선택한 그리드 행 번호
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    if (psType == "CREATE") { // 신규
        
        voDmDtlParam.setValue("BBSCTT_TYPE_SE_CD", app.lookup("rdb1").value);
    } else {
        voDmDtlParam.setValue("BBSCTT_ESNTAL_NO", voDsBoardList.getValue(vnRowIdx, "BBSCTT_ESNTAL_NO"));
        voDmDtlParam.setValue("BBSCTT_TYPE_SE_CD", voDsBoardList.getValue(vnRowIdx, "BBSCTT_TYPE_SE_CD"));
        voDmDtlParam.setValue("RETE_ESNTAL_NO", voDsBoardList.getValue(vnRowIdx, "RETE_ESNTAL_NO"));
    }
    
    // 상세화면의 함수를 호출하여 데이터 전달
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        
        if (voEmbApp.hasAppMethod("setDtlData")) {
            voEmbApp.callAppMethod("setDtlData", psType, voDmDtlParam.getDatas());
            console.log("voDmDtlParam : ", voDmDtlParam);
            console.log("????")
        }
    });
    
    // 게시판 작성 탭 이동
    selectMdiItem(2);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    var btnSearch = e.control;
    doList();
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
//    app.lookup("dmTime").setValue("startDate", moment().format("20220501"));
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMM01"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("grpSearch").redraw();
    
    util.Submit.send(app, "subOnLoad", function() {
        
        console.log("dsBbscttTypeSeCd :::::: " + app.lookup("dsBbscttTypeSeCd").getValue(0, "CMMNS_CD_VALUE"));
        app.lookup("dmSearchParam").setValue("BBSCTT_TYPE_SE_CD", "31"); // 31:네이버
        
        var dmSearchParam = app.lookup("dmSearchParam");
        var userName = userInfo["USER_NM"];
        var userGroupAuthrt = userInfo["GROUP_AUTHRT_SE_CD"];
        
        // 그룹권한구분코드 340(기관-담당자)
        if (userGroupAuthrt == "340")
            dmSearchParam.setValue("WRTR_NM_ENCPT", userName);
        
        doList();
    });
}

/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    setDtlType("CREATE");
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e) {
    var comPageIndex = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    var btnSearch = e.control;
    util.DataMap.clear(app, "dmSearchParam");
    //    util.DataMap.clear(app, "dmTime");
    
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMM01"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    doList();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdBoardListRowDblclick(e) {
    var grdBoardList = e.control;
    setDtlType("READ");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb13SelectionChange(e) {
    var cmb13 = e.control;
    
    app.lookup("cmb14").value = "";
    app.lookup("cmb15").value = "";
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb14SelectionChange(e) {
    var cmb14 = e.control;
    
    app.lookup("cmb15").value = "";
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb16SelectionChange(e) {
    var cmb16 = e.control;
    
    app.lookup("cmb17").value = "";
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb1 = e.control;
    
    app.lookup("cmb2").clearSelection();
    
    if (cmb1.value == '1') {
        
        app.lookup("cmb2").filterExp = "value == '' || value == '01' || value == '02' || value == '03'";
        
    } else if (cmb1.value == '6') {
        
        app.lookup("cmb2").filterExp = "value == '' || value == '03' || value == '05' || value == '99'";
        
    } else if (cmb1.value == '7') {
        
        app.lookup("cmb2").filterExp = "value == '' || value == '04'";
        
    } else if (cmb1.value == '9') {
        
        app.lookup("cmb2").filterExp = "value == ''";
        
    }
    
    app.lookup("cmb2").selectItem(0);
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch2Search(e) {
    var comBtnSearch2 = e.control;
    app.lookup("dmPage").setValue("pageNo", 1); // 검색할 때 페이지 초기화 
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch2Clear(e) {
    var comBtnSearch2 = e.control;
    var comBtnSearch2 = e.control;
    util.DataMap.clear(app, "dmSearchParam");
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMM01"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    //    app.lookup("grpSearch").redraw();
    
    app.lookup("dmSearchParam").setValue("BBSCTT_TYPE_SE_CD", "31"); // 31:네이버
    
    doList();
}

function rdbTypeSelectionChange(psState) {
    var vcTypeRdb = app.lookup("rdb1");
    var vcTypeRdbVal = vcTypeRdb.value;
    
    var dmSearch = app.lookup("dmSearchParam");
    
    var vcSearchGrp = app.lookup("grpSearch");
    var vcCrisisMngGrp = app.lookup("grpCrisisMngSearch");
    var vcReteDlivGrp = app.lookup("grpReteDlivSearch");
    var vcGrdListLayout = app.lookup("grdBoardList");
    
    dmSearch.reset();
    dmSearch.setValue("BBSCTT_TYPE_SE_CD", vcTypeRdbVal);
    
    if (vcTypeRdbVal == '31') {
        // 검색 Group Child Group
        vcCrisisMngGrp.enabled = true;
        vcReteDlivGrp.enabled = false;
        
        // 목록 Grid Header Column
        vcGrdListLayout.columnVisible(5, true);
        vcGrdListLayout.columnVisible(8, false);
        vcGrdListLayout.columnVisible(9, false);
    } else if (vcTypeRdbVal == '18') {
        // 검색 Group Child Group
        vcCrisisMngGrp.enabled = true;
        vcReteDlivGrp.enabled = true;
        
        // 목록 Grid Header Column
        vcGrdListLayout.columnVisible(5, true);
        vcGrdListLayout.columnVisible(8, false);
        vcGrdListLayout.columnVisible(9, true);
    } else if (vcTypeRdbVal == '36') {
        // 검색 Group Child Group
        vcCrisisMngGrp.enabled = false;
        vcReteDlivGrp.enabled = false;
        
        // 목록 Grid Header Column
        vcGrdListLayout.columnVisible(5, false);
        vcGrdListLayout.columnVisible(8, true);
        vcGrdListLayout.columnVisible(9, false);
    }
    
    doList();
}

/*
 * "네이버 지식 새창으로 열기" 아웃풋(opt5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt5Click(e) {
    var opt5 = e.control;
    var linkUrl = "https://nid.naver.com/nidlogin.login?mode=form&url=https%3A%2F%2Fkin.naver.com%2Fmyinfo%2FdirectQuestionList.nhn";
    window.open(linkUrl, "CafeOpen", "target='_blank'");
}