/************************************************
 * @파일명 : evlCnsttn.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 3. 오전 11:19:34
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-15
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

    var dmSearch = app.lookup("dmSearch");    
    dmSearch.setValue("RLVT_YR", app.lookup("cmb1").value);         // 해당년도    
    dmSearch.setValue("EVL_GROUP_SE_CD", app.lookup("cmb2").value); // 그룹선택
    dmSearch.setValue("EVL_TME_SE_CD", app.lookup("cmb3").value);   // 회차선택
    
//    console.log("dmSearch:::::::::::::::" + dmSearch.getValue("EVL_GROUP_SE_CD").toString());
    
	//조회 서브미션 호출
	util.Submit.send(app, "subEvlCnsttnList", function(pbSuccess){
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
 * 데이터 확정
 */
function doCfmtnSave(){
    
    var objGrd    = app.lookup("grd1");
    var vnRowData = objGrd.getSelectedRow().getRowData();
    var voDsMap = app.lookup("dmCfmtnSave");
    
    console.log("vnRowData.EVFO_MNG_SN :::::: " + vnRowData.EVFO_MNG_SN );
    var dsEvlCnsttnList = app.lookup("dsEvlCnsttnList");    
    voDsMap.setValue("EVFO_MNG_SN", vnRowData.EVFO_MNG_SN); // 평가일련번호    
    
    // 확정저장 서브미션 호출
    util.Submit.send(app, "subCfmtnSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 * 데이터 확정 취소
 */
function doCfmtnRtrcnSave(){
    
    var objGrd    = app.lookup("grd1");
    var vnRowData = objGrd.getSelectedRow().getRowData();
    var voDsMap = app.lookup("dmCfmtnSave");
    
    var oRow = objGrd.getSelectedRowIndex();
    
    var dsEvlCnsttnList = app.lookup("dsEvlCnsttnList");    
    voDsMap.setValue("EVFO_MNG_SN", vnRowData.EVFO_MNG_SN); // 평가일련번호    
    voDsMap.setValue("RLVT_YR", vnRowData.RLVT_YR); // 해당년도
    voDsMap.setValue("EVL_TME_SE_CD", vnRowData.EVL_CD); // 평가회차구분코드  
    voDsMap.setValue("EVL_GROUP_SE_CD", vnRowData.EVL_GROUP); // 평가그룹구분코드      
    
    console.log("평가그룹구분코드 :::::: " + vnRowData.EVL_GROUP );
    
    // 확정취소 서브미션 호출
    util.Submit.send(app, "subCfmtnRtrcnSave", function(pbSuccess){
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
	
	app.lookup("cmb1").value = moment().format('YYYY');    
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-5, "year").format('YYYY'),moment().add(-5, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-4, "year").format('YYYY'),moment().add(-4, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-3, "year").format('YYYY'),moment().add(-3, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-2, "year").format('YYYY'),moment().add(-2, "year").format('YYYY')));
	app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-1, "year").format('YYYY'),moment().add(-1, "year").format('YYYY')));
	app.lookup("cmb1").addItem(new cpr.controls.Item(moment().format('YYYY'),moment().format('YYYY')));
	app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(1, "year").format('YYYY'),moment().add(1, "year").format('YYYY')));
	app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(2, "year").format('YYYY'),moment().add(2, "year").format('YYYY')));
	app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(3, "year").format('YYYY'),moment().add(3, "year").format('YYYY')));
	app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(4, "year").format('YYYY'),moment().add(4, "year").format('YYYY')));
	app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(5, "year").format('YYYY'),moment().add(5, "year").format('YYYY')));
    
	// 조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
            
//            doList();
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
}

/*
 * "등록" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 등록버튼 클릭 
 */
function onBtn7Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn7 = e.control;
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlCnsttn_reg", "평가구성 등록", 540, 400, function(/* cpr.events.CUIEvent */ e){
        
        /** @type cpr.controls.Dialog */
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        var eventType = returnValue.type;
        
        if (eventType != "close") {

            doList("save");
            
        }
         
    }, {mode:"I"});
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    var comBtnSearch1 = e.control;
    
    // 평가구성 조회
    doList("search");
}

/*
 * "확정" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 확정버튼
 */
function onBtn1Click(e){
    
    var btn1 = e.control;
    
    util.Msg.confirm(app, "CRM-M004", null, function(){
        // 확정 하시겠습니까?
        doCfmtnSave(); // 확정저장
    }, function(){        
    }, "확정 확인");    
}

/*
 * "확정취소" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 확정취소버튼
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    util.Msg.confirm(app, "CRM-M005", null, function(){
        // 확정취소 하시겠습니까?
        doCfmtnRtrcnSave(); // 확정취소
    }, function(){        
    }, "확정 취소");   
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.reset();
    dmSearch.setValue("RLVT_YR", moment().format("YYYY"));
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(e){
    var btnRevise = e.control;
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    var initValue = {
        mode:"U"
       , RLVT_YR          : app.lookup("dsEvlCnsttnList").getValue(oRow, "RLVT_YR")
       , EVL_GROUP_SE_CD  : app.lookup("dsEvlCnsttnList").getValue(oRow, "EVL_GROUP_SE_CD")
       , EVL_TME_SE_CD    : app.lookup("dsEvlCnsttnList").getValue(oRow, "EVL_TME_SE_CD")
       , EVFO_MNG_SN      : app.lookup("dsEvlCnsttnList").getValue(oRow, "EVFO_MNG_SN")
    }
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlCnsttn_reg", "평가구성 수정", 540, 400, function(/* cpr.events.CUIEvent */ e) {
        
        /** @type cpr.controls.Dialog */
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        var eventType = returnValue.type;
        
        if(!returnValue) return;
        
        if (eventType != "close") {
            
            doList("save");            
            
        }
        
    }, initValue);
    
}
