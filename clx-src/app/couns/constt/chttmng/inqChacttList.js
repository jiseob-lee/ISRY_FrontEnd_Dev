/************************************************
 * @파일명 : inqChacttList.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 4. 19. 오전 9:29:13
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - 디자인 : lee.sangtek 2022-06-02
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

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
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                //            var ddd = util.DataSet.getValue(app, "dsBoardList", 0, "CHTT_TYPE_SE_NM");          
                
            }
        }
    });
}

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    if (pnItemId) {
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
    
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    voDmDtlParam.setValue("CHRO_NO", voDsBoardList.getValue(vnRowIdx, "CHRO_NO"));
    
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
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMMDD"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    
    var dmSearchParam = app.lookup("dmSearchParam");
    var userName = userInfo["USER_NM"];
    var userGroupAuthrt = userInfo["GROUP_AUTHRT_SE_CD"];
    
    // 그룹권한구분코드 340(기관-담당자)
    if (userGroupAuthrt == "340")
        dmSearchParam.setValue("CNSLTNT_NM_ENCPT", userName);
    
    /*
    // 본인 채팅내역 가져오기 관련 테스트 버튼.
    if(userInfo["USER_ID"] == "ailoveu2001"){
        app.lookup("btn1").visible = true;
        app.lookup("grp6").visible = true;
        app.lookup("grp7").visible = true;
    }
    */
    util.Submit.send(app, "subOnLoad", function() {
        doList();
    });
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e) {
    var comBtnSearch1 = e.control;
    util.DataMap.reset(app, "dmSearchParam");
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMMDD"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    
    var dmSearchParam = app.lookup("dmSearchParam");
    var userName = userInfo["USER_NM"];
    var userGroupAuthrt = userInfo["GROUP_AUTHRT_SE_CD"];
    
    // 그룹권한구분코드 340(기관-담당자)
    if (userGroupAuthrt == "340")
        dmSearchParam.setValue("CNSLTNT_NM_ENCPT", userName);
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e) {
    var comBtnSearch1 = e.control;
    app.lookup("dmPage").setValue("pageNo", 1);
    
    //검색기간 31일 초과 제한처리 추가
    var sDate = app.lookup("dmTime").getValue("startDate");
        sDate = new Date(sDate.substring(0,4), sDate.substring(4,6), sDate.substring(6,8));
    var eDate = app.lookup("dmTime").getValue("endDate");
        eDate = new Date(eDate.substring(0,4), eDate.substring(4,6), eDate.substring(6,8));
    
    var currDay = 24 * 60 * 60 * 1000; // 시 * 분 * 초 * 밀리세컨
    var dateDiff = eDate.getTime() - sDate.getTime();
        dateDiff = dateDiff / currDay;
    
    if(dateDiff > 31){
        util.Msg.alert(app, "기간검색은 31일 이내만 가능합니다.", null, function(){
            }, "검색기간 제한 초과");
        return;
    }else{
        doList();    
    }
    
    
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
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e) {
    var comPageIndex = e.control;
    doList();
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb13SelectionChange(e){
    var cmb13 = e.control;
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
    
    // 문제상태및원인 분류 콤보박스
    var vcCmbProbmLv2 = app.lookup("cmb16");

    if (CodeId == "PROBM_STTS_LCLAS_SE_CD") {
        
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv2.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        
        // 대분류 변경시 하위 콤보 초기화
        vcCmbProbmLv2.putValue("");

    }
    
}

/*
 * "채팅 콜" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    var dmChroNo = app.lookup("dmChroNo");
    if(ValueUtil.isNull(dmChroNo.getValue("CHTT_TYPE"))){
        util.Msg.alert(app, "채팅 유형을 선택하세요");
        return;
    }
    
    if(ValueUtil.isNull(dmChroNo.getValue("CHRO_NO"))){
        util.Msg.alert(app, "채팅방 번호를 입력 하세요.");
        return;
    }
    var dsChttTySeCd = app.lookup("dsChttTySeCd");
    var chttTyRow = dsChttTySeCd.findFirstRow("CMMNS_CD_VALUE == '" + dmChroNo.getValue("CHTT_TYPE") + "'").getIndex();
    var appCode = dsChttTySeCd.getValue(chttTyRow, "ADDTNG_MNG_VALUE2");
    var secretCode = dsChttTySeCd.getValue(chttTyRow, "ADDTNG_MNG_VALUE4");
    dmChroNo.setValue("APP_CODE", appCode);
    dmChroNo.setValue("SECRET_CODT", secretCode);
    
    util.Submit.send(app, "subGetMyChtt", function(pbSuccess) {
        var msg = app.lookup("dmRtnMsg").getValue("RETURN_MSG")
        util.Msg.alert(app, msg);
    });
}
