/************************************************
 * @파일명 : statsrealpersonlist.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 6. 17. 오후 3:23:27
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
		    cntSum();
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
	
	// 화면 구성시 필요한 데이터 조회
	var dmSearch = app.lookup("dmSearch");
	dmSearch.setValue("STATS_SE", ""); // 전체
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
			app.lookup("cmndaterangecombo1").resetDate();
		}
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 조회조건 유효성 체크
    //if(!util.validate(app, "grpSearch")) return false;
    var dmSearch = app.lookup("dmSearch");
    if(ValueUtil.isNull(dmSearch.getValue("SEARCH_TYPE"))){
        util.Msg.alert(app, "조회 구분을 선택하세요.");
        return;
    }
    if(ValueUtil.isNull(dmSearch.getValue("SRT_DT")) || ValueUtil.isNull(dmSearch.getValue("END_DT"))){
        util.Msg.alert(app, "조회 일/기간을 선택하세요.");
        return;
    }
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    var comBtnSearch2 = e.control;
    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("SEARCH_TYPE", "");
    dmSearch.setValue("CTPV_CD", "");
    dmSearch.setValue("SGG_CD", "");
    dmSearch.setValue("INST_NO", "");
    dmSearch.setValue("INST_NM", "");
    dmSearch.setValue("SRT_DT", "");
    dmSearch.setValue("END_DT", "");
    app.lookup("cmndaterangecombo1").startDate = "";
    app.lookup("cmndaterangecombo1").endDate = "";
    app.lookup("cmndaterangecombo1").visible = false;
    util.Control.redraw(app, "grpSearch");
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbInqSprtn2SelectionChange(e){
    var rdbInqSprtn = e.control;
    app.lookup("cmndaterangecombo1").visible = true;
    app.lookup("cmndaterangecombo1").setTerm(rdbInqSprtn.value);
}

function cntSum(){
    var dsList = app.lookup("dsList");
    var allSum = 0;
    var sum01 = 0;
    var sum02 = 0;
    var sum03 = 0;
    var sum04 = 0;
    
    for(var i = 0; i < dsList.getRowCount(); i++){
        // 시도센터의 경우 시군구 지움
        if(dsList.getValue(i, "INST_TYPE_SE_CD") == "5"){ // 시도센터(경기도학교밖청소년지원센터)
            dsList.setValue(i, "SGG_CD", "");
            dsList.setValue(i, "SGG_NM", "");
        }
        var dsListColName = dsList.getColumnNames();
        for(var j = 0; j < dsListColName.length; j++){
            if(dsListColName[j].indexOf("COL01") > -1){
                sum01 += ValueUtil.fixNumber(dsList.getValue(i, dsListColName[j]));
            }
            if(dsListColName[j].indexOf("COL02") > -1){
                sum02 += ValueUtil.fixNumber(dsList.getValue(i, dsListColName[j]));
            }
            if(dsListColName[j].indexOf("COL03") > -1){
                sum03 += ValueUtil.fixNumber(dsList.getValue(i, dsListColName[j]));
            }
            if(dsListColName[j].indexOf("COL04") > -1){
                sum04 += ValueUtil.fixNumber(dsList.getValue(i, dsListColName[j]));
            }
        }
        allSum = sum01 + sum02 + sum03 + sum04;
        
        dsList.setValue(i, "SUM01", sum01);
        dsList.setValue(i, "SUM02", sum02);
        dsList.setValue(i, "SUM03", sum03);
        dsList.setValue(i, "SUM04", sum04);
        dsList.setValue(i, "TOT_SUM", allSum);
        
        allSum = 0;
        sum01 = 0;
        sum02 = 0;
        sum03 = 0;
        sum04 = 0;
    }
    util.Control.redraw(app, "grdList");
}