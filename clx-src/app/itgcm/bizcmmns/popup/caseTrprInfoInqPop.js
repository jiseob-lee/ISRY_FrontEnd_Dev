/************************************************
 * @파일명 : caseTrprInfoInqPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 5. 11. 오전 9:19:44
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsFormat       = app.getAppProperty("format");
var vdTodayDate    = moment().format(vsFormat); // 오늘일자
var vsToday        = moment().subtract(0, "months").format("YYYYMMDD");     // 오늘일자(YYYYMMDD)

var vsMonth        = moment().subtract(0, "months").format("YYYYMM");       // 이번달(YYYYMM)
var vsCurrentYear  = moment().subtract(0, "months").format("YYYY");         // 올해연도(YYYY)
var vsCurrentMonth = moment().subtract(0, "months").format("MM");           // 올해월(MM)
var vsCurrentDay   = moment().subtract(0, "months").format("DD");           // 오늘일자(DD)

//사용자 권한 시스템
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");
var enfsnNo       = util.Auth.getUserInfo(app, "ENFSN_NO");
console.log("enfsnNo = ", enfsnNo);
var targetInst = false;
//=================================================================================
// [Function]
//=================================================================================

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;

    // 화면 목록 호출
    doList();
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voDsMap = app.lookup("dmSearch");
    //voDsMap.setValue("START_DATE"      , vdTodayDate.substring(0,4) + "0101");
    //voDsMap.setValue("END_DATE"        , vsToday);
    voDsMap.setValue("START_DATE", DateUtil.getFewMonthAgoDate(6, 0)['startDate']);
    voDsMap.setValue("END_DATE"  , DateUtil.getFewMonthAgoDate(6, 0)['endDate']);  
    voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
    voDsMap.setValue("ENFSN_NO"        , enfsnNo);
    
    // 파라메터 가져오기
    var voInitValue = app.getHostProperty("initValue");
    if(voInitValue) {
        voDsMap.setValue("TRPR_NM", voInitValue["TRPR_NM"]); // 대상자명

        if(voInitValue["TARGET_INST"]){
            voDsMap.setValue("TARGET_INST", 'TARGET_INST'); // 대상기관만 가져옴(세션기준)
            targetInst = true;
        }
        
        if(voInitValue["TRMN_YN"]){
            voDsMap.setValue("TRMN_YN", voInitValue["TRMN_YN"]); // 종결신청 사례 조회여부
        }
    }
    console.log(app.lookup("dmSearch").getDatas());
    util.Control.redraw(app, "grpSearch");

    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {});

    // 화면 목록 호출
    doList();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){

    app.close();
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    
    var grdChkRowData = [];                                                    // 선택된 rowData 담을 배열
    var grdChkRowIdx  = util.Grid.getCheckedRowIndex(app, "caseTrprInfoList"); // 현재 체크되어 있는 rowIdex 반환(행선택은 제외_체크박스만)

    for (var i=0; i<grdChkRowIdx.length; i++){
        util.Grid.getDataRow(app, "caseTrprInfoList", grdChkRowIdx[i]);        // 현재 checke된 rowIndex의 GridRow객체를 반환
        grdChkRowData[i] = util.Grid.getDataRow(app, "caseTrprInfoList", grdChkRowIdx[i]).getRowData();
    }

    app.close(grdChkRowData);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){

    // 그리드 변경사항 체크
    if (util.Grid.isModified(app, "caseTrprInfoList", "CRM", search)) return false;

    search();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onTrprInfoListRowDblclick(e){

    var selectRowData = [];                                          // 선택된 rowData 담을 배열
    var rowIdx        = util.Grid.getIndex(app, "caseTrprInfoList"); // 그리드의 현재 선택된 행의 인덱스(Index)

    util.Grid.getDataRow(app, "caseTrprInfoList", rowIdx);           // 현재 선택된 rowIndex의 GridRow객체를 반환
    selectRowData[0] = util.Grid.getDataRow(app, "caseTrprInfoList", rowIdx).getRowData();

    app.close(selectRowData);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch2Clear(e){
    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");

    // 2.검색조건 등록일자 값 셋팅 ( 현재날짜 기준 from 현재날짜 기준 2주전 to 현재날짜)
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue("START_DATE"      , vdTodayDate.substring(0,4) + "0101");
    voDsMap.setValue("END_DATE"        , vsToday);
    voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
    debugger;
    if(targetInst){
        voDsMap.setValue("TARGET_INST", 'TARGET_INST');
    }

    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 4. 이전검색 그리드 데이터셋 클리어
    util.DataSet.clear(app, "dsCaseTrprInfo");
    app.lookup("TitleTrprInfo").setAppProperty("rowCount", 0);

    util.Control.setFocus(app, "ipb_TRPR_NM");
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onComBtnSearch1Search();
    }
}
