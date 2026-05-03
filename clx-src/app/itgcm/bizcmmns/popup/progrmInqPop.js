/************************************************
 * @파일명 : progrmInqPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 6. 15. 오후 2:53:24
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sResrceNo      = null;
var sProgrmTtlNm   = null;
var sProgrmBgngYmd = null;
var sProgrmEndYmd  = null;

var multiChc = false;

//=================================================================================
// [Function]
//=================================================================================     

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                //rowCntCheck(); // 검색 후 그리드 목록 1개 일시 검색된 row 호출 페이지로 return 후 창 닫기
            }
        }
    });
}

/**
 *  검색 데이터 조회 후 리턴행 1개일시 해당 1개 로우데이터값 호출화면으로 return 후 팝업창 닫기
 */
function rowCntCheck(){

    var rowCnt          = util.Grid.getRowCount(app, "grdProgrmList");                     // 그리드의 로우 갯수 반환 
    var rowIdx          = util.Grid.getIndex(app, "grdProgrmList");                        // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData   = util.Grid.getDataRow(app, "grdProgrmList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환
        
    // 그리도 검색 후 선택된 데이터 1개일시 해당로우 데이터값 호출화면으로 return    
    if(rowCnt == 1){
        app.close(selectRowData);
    
    // 검색 데이터가 없을시 안내 Alert     
    } else if (rowCnt == 0){
        util.Msg.alert(app, "검색된 데이터가 없습니다.", null, null, "시군구 목록", null);
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue["MULTI_CHC"]) {
        multiChc = voInitValue["MULTI_CHC"]
        app.lookup("grdProgrmList").columnVisible(1, true);
        app.lookup("grdProgrmList").columnVisible(0, false);
    }

    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {

        if (voInitValue) {
            var voDsMap = app.lookup("dmSearch");

            sResrceNo      = voInitValue["RESRCE_NO"];
            sProgrmTtlNm   = voInitValue["PROGRM_TTL_NM"];
            sProgrmBgngYmd = voInitValue["PROGRM_BGNG_YMD"];
            sProgrmEndYmd  = voInitValue["PROGRM_END_YMD"];

            voDsMap.setValue("RESRCE_NO"      , voInitValue["RESRCE_NO"]);       // 자원번호
            voDsMap.setValue("PROGRM_TTL_NM"  , voInitValue["PROGRM_TTL_NM"]);   // 프로그램제목명
            voDsMap.setValue("PROGRM_BGNG_YMD", voInitValue["PROGRM_BGNG_YMD"]); // 프로그램시작일자
            voDsMap.setValue("PROGRM_END_YMD" , voInitValue["PROGRM_END_YMD"]);  // 프로그램종료일자
            
            util.Control.redraw(app, "grpSearch");
        }

        // 화면 목록 호출
        doList();
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){

    // 검색조건 리스트 조회 요청
    doList();    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){

    util.DataMap.reset(app, "dmSearch");
    util.DataMap.setValue(app, "dmSearch", "RESRCE_NO"      , sResrceNo);
    util.DataMap.setValue(app, "dmSearch", "PROGRM_TTL_NM"  , sProgrmTtlNm);
    util.DataMap.setValue(app, "dmSearch", "PROGRM_BGNG_YMD", sProgrmBgngYmd);
    util.DataMap.setValue(app, "dmSearch", "PROGRM_END_YMD" , sProgrmEndYmd);

    util.Control.redraw(app, "grpSearch");    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdProgrmListRowDblclick(e){
    if (!multiChc){
        var rowIdx = util.Grid.getIndex(app, "grdProgrmList");                               // 그리드의 현재 선택된 행의 인덱스(Index)
        var selectRowData = util.Grid.getDataRow(app, "grdProgrmList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환
    
        app.close(selectRowData);
    }
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){

    app.close();
}

/*
 * "선택" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){
    if (multiChc){
        var rowIdxs = util.Grid.getCheckedRowIndex(app, "grdProgrmList");
        var selectRowDatas = [];
        for(var idx = 0; idx < rowIdxs.length; idx++){
            var rowIdx = rowIdxs[idx];
            selectRowDatas.push(util.Grid.getDataRow(app, "grdProgrmList", rowIdx).getRowData());
        }
        
        app.close(selectRowDatas);
    } else {
        var rowIdx = util.Grid.getIndex(app, "grdProgrmList");                               // 그리드의 현재 선택된 행의 인덱스(Index)
        var selectRowData = util.Grid.getDataRow(app, "grdProgrmList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환
    
        app.close(selectRowData);
    }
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
