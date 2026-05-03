/************************************************
 * @파일명 : mettingPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 2. 8. 오후 3:08:32
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK")      .replace(",", "").replace(",", "");


//=================================================================================
// [Function]
//================================================================================= 	
///**
// * 목록 데이터 조회 서브미션 호출
// * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
// */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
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
 * 팝업 조건에 따라 CRUD 적용
 * @param String psType
 */
function setInquery(psType){
    
    console.log("untTaskwk : ", untTaskwk);
    console.log("psType : ", psType);
    
    if (psType == "") {
        util.DataMap.setValue(app, "dmListParam", "UNT_TASKWK_SE_CD", untTaskwk);
    } else {
        util.DataMap.setValue(app, "dmListParam", "UNT_TASKWK_SE_CD", "");
    }    

}


//=================================================================================
// [Control Event Function]
//=================================================================================
//



///*
// * 루트 컨테이너에서 load 이벤트 발생 시 호출.
// * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
// */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var voInitValue = app.getHostProperty("initValue");
    var rowData = voInitValue["data"];

    var cmbInstSe = app.lookup("cmbInstSe");
    cmbInstSe.value = rowData;
    setInquery(rowData);

    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            
            util.Control.redraw(app, "grpSearch");
            
            // 조회 버튼 클릭                       
           util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
            
        }
    });

}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;

    setInquery(app.lookup("cmbInstSe").value);

    doList();
}

/*
 * "선택" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnSelect = e.control;
    
    var rowData = app.lookup("grdList").getSelectedRow().getRowData();

    app.close(rowData);
    
}

/*
 * "닫기" 버튼(btnColse)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnColseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnColse = e.control;
    
    app.close();
}


/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(/* cpr.events.CGridMouseEvent */ e){
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;

    // 선택 버튼 클릭                       
    util.Control.dispatchEvent(app, "btnSelect", "click");
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmListParam");

    app.lookup("cmbInstSe").value = "";  //위원회구분
    app.lookup("rdbNowActvtYn").value = ""; //현재활동여부
    app.lookup("ipbInstNm").value = ""; //기관명
  
    // 2.검색조건 등록일자 값 셋팅 
    setInquery("");
    
    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 4.조회 버튼 클릭                       
   util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");        
    
}
