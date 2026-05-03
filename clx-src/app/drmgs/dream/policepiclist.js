/************************************************
 * @파일명 :   policepiclist.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 5. 17. 오후 2:22:26
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : Cha.Yoon.Hee
 *  -[2022. 6. 21,Kim MyeongHee] 디자인 수정
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var rgnCd        = util.Auth.getUserInfo(app, "RGN_CD");              // 지역코드
var instNo        = util.Auth.getUserInfo(app, "INST_NO");                  // 기관 번호
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    app.lookup("dmSearch").setValue("PIC_EDU_CD", "PIC"); // 경찰청 담당자 조회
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
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
		}
	});
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	// 화면 구성시 필요한 데이터 조회
    var dsRegion = app.lookup("dsRegion");
    var dsRegion2 = app.lookup("dsRegion2");
    var dsPicStation = app.lookup("dsPicStation");
    util.Submit.send(app, "subRegion", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            //app.lookup("cmb1").value = rgnCd.substr(0, 2);
            //app.lookup("cmb3").value = "";
            //filterSet(dsRegion2, "CTPV_SE_CD", rgnCd.substr(0, 2));
            //app.lookup("cmb2").value = rgnCd;
            //filterSet(dsPicStation, "INST_NO", " ");
            onCmb2SelectionChange();
        }
    });
    console.log(instNo);
    //app.lookup("dmSearch").setValue("SGG_CD", rgnCd); // 지역코드
    filterSet(dsRegion2, "CTPV_SE_CD", " ");
    doList("search");
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
	app.lookup("dmSearch").setValue("RGN_CD", rgnCd);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(e){
    var grd1 = e.control;
    var dsList = app.lookup("dsList");
    var rowDatas = grd1.getSelectedRowIndex();
    var initValue = dsList.getRowData(rowDatas);
    util.Dialog.open(app, "app/drmgs/dream/policepiclist_doc", "경찰서 담당자 상세조회", 940, 760, function() {
        
    },{"rowDatas" : initValue});
    
}

/*
 * dataSet에 setFilter
 */
function filterSet(dataSet, strColumn, strFilter){
    dataSet.setFilter(strColumn + " == '" + strFilter + "'");
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb1 = e.control;
    var cmb2 = app.lookup("cmb2");
    var cmb3 = app.lookup("cmb3");
    cmb2.value = "";
    cmb3.value = "";
    var dsRegion2 = app.lookup("dsRegion2");
    filterSet(dsRegion2, "CTPV_SE_CD", cmb1.value);
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb3 = app.lookup("cmb3");
    cmb3.value = "";
    var dsPicStation = app.lookup("dsPicStation");
    filterSet(dsPicStation, "SGG_CD", app.lookup("cmb2").value);
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
    doList("search");
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    app.lookup("cmb1").value = "";
    app.lookup("cmb2").value = "";
    app.lookup("cmb3").value = "";
    filterSet(app.lookup("dsRegion2"), "CTPV_SE_CD", " ");
    //app.lookup("cmb2").value = rgnCd;
    filterSet(app.lookup("dsPicStation"), "INST_NO", " ");
    app.lookup("rdb1").value = "";
    app.lookup("ipb1").value = "";
    onCmb2SelectionChange();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}
