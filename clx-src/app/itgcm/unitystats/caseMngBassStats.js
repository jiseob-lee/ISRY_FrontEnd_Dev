/************************************************
 * @파일명 : uneartMngStats.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2023. 1. 4. 오후 5:47:54
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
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


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK");
	
	//청소년 쉼터일경우 검색조건 추가
	if(untTaskwk == "U04") {
	    app.lookup("grp4").visible = true;
	}else {
	    app.lookup("grp4").visible = false;
	}
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){	});
	util.Submit.send(app, "subOnload2", function(pbSuccess){
	    onBtnResetClick(e);
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
	
	doList();
}


/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnResetClick(e){
    var comBtnSearch1 = e.control;
    app.lookup("dmSearch").reset();
    
    app.lookup("rdbInqSprtn").clearSelection();
    app.lookup("cmb1").value = "";
    app.lookup("cmb2").value = "";
    app.lookup("comSearchInput").value = "";
    app.lookup("rdbInqSprtn2").value = "";
    app.lookup("cmb_FAM_SHAPE_SE_CD").value = "";
    app.lookup("cmb_PBLAST_SE_CD").value = "";
    app.lookup("cmb_FAM_CHAR_SE_CD").value = "";
    app.lookup("cmb_RCPT_RQST_COURS_LCLAS_SE_CD").value = "";
    app.lookup("cmb_RCPT_RQST_COURS_MLSFC_SE_CD").value = "";
    app.lookup("cmb_PROBM_STTS_LCLAS_SE_CD").value = "";
    
    app.lookup("cmndaterangecombo1").dateType = "DAY";
    app.lookup("cmndaterangecombo1").visible = false;
    util.Control.setEnable(app, true, ["cmb1", "cmb2", "comSearchInput"]);
    util.Control.setEnable(app, false, "cmb_RCPT_RQST_COURS_MLSFC_SE_CD");
    
    app.lookup("grpSearch").redraw();
}


/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbInqSprtnSelectionChange(e){
    app.lookup("cmndaterangecombo1").visible = true;
    if (e.newSelection)
        app.lookup("cmndaterangecombo1").dateType = e.newSelection.value;
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputSearch(e){
    var comSearchInput = e.control;
    var appid       = "app/itgcms/syscmmn/popup/OrganizationView";
    var headerTitle = "의뢰 기관 조회";
    var width       = 940;
    var height      = 760;
    
    var dmSearch = app.lookup("dmSearch");
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO")); 
            dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM"));
            app.lookup("cmb1").value = "";
            app.lookup("cmb1").enabled = false;
            app.lookup("cmb2").value = "";
            app.lookup("cmb2").enabled = false;
        }
        util.Control.redraw(app, "grp38");
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb2 = app.lookup("cmb2");
    cmb2.selectItem(0);
    setInstNo();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e){
    var cmb2 = e.control;
    setInstNo();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * 시도, 시군구 선택 값에 따라 기관 검색창 enable, value 설정
 */
function setInstNo(){
    var cmb1 = app.lookup("cmb1").value;
    var cmb2 = app.lookup("cmb2").value;
    var comSearchInput = app.lookup("comSearchInput");
    if(!ValueUtil.isNull(cmb1) || !ValueUtil.isNull(cmb2)){
        comSearchInput.enabled = false;
        comSearchInput.value = "";
    } else {
        comSearchInput.enabled = true;
    }
    util.Control.redraw(app, "grp38");
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_RCPT_RQST_COURS_LCLAS_SE_CDSelectionChange(e){
    var cmbLclas = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    
    var vcCmbLclas = app.lookup("cmb_RCPT_RQST_COURS_LCLAS_SE_CD");
    var vcCmbMlsfc = app.lookup("cmb_RCPT_RQST_COURS_MLSFC_SE_CD");
    
    if (vcCmbMlsfc.getItems().length > 1) {
        vcCmbMlsfc.enabled = true;
    } else {
        vcCmbMlsfc.enabled = false;
    }
    
    // 대분류 변경시 하위 콤보 초기화
    vcCmbMlsfc.selectItem(0);
}



