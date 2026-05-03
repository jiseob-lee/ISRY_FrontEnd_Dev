/************************************************
 * @파일명 : BbsesmsList.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 4. 22. 오후 1:13:48
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Cha.Yoon.Hee
 * - 디자인 : lee.sangtek 2022-06-10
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
    dmSearch.setValue("WRTR_NM_ENCPT", app.lookup("ipbWrtrNm").value);       // 작성자    
    dmSearch.setValue("BBSCTT_TTL_NM", app.lookup("ipbBbscttTtlNm2").value); // 제목
    dmSearch.setValue("STARTDT", app.lookup("cmnDaterangePickerWrtDt2").startDate);    
    dmSearch.setValue("ENDDT", app.lookup("cmnDaterangePickerWrtDt2").endDate);  
    
    console.log("dmSearch:::::::::::::::" + dmSearch.getValue("WRTR_NM_ENCPT").toString());
    
    //조회 서브미션 호출
    util.Submit.send(app, "subChrctrSndngList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            util.Control.redraw(app, "grdList");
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

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
        }
              
    }, initValue);   
}
//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	app.lookup("dmSearch").setValue("STARTDT", moment().format("YYYYMMDD"));
    app.lookup("dmSearch").setValue("ENDDT", moment().format("YYYYMMDD"));
    
    doList();
    
//	// 조회 서브미션 호출
//    util.Submit.send(app, "subOnload", function(pbSuccess){
//        if(pbSuccess){
//        }
//    });
	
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
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 * 조회버튼
 */
function onComBtnSearch2Search(e){
    var comBtnSearch2 = e.control;
    
    doList("search");
    
}

/*
 * "SMS 보내기" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * SMS 보내기 버튼
 */
function onBtnAdd2Click(e){
    var btnAdd2 = e.control;
    
    var objGrd    = app.lookup("grdList");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    var voDsMapList = app.lookup("dsChrctrSndngList");
    
//    for(var i=0; i<oRow; i++){
    for(var i=0; i<voDsMapList.getRowCount(); i++){    
//        console.log("CHK ::::::::::: " + voDsMapList.getValue(i, "CHK")); 
//        console.log("MBL_TELNO_ENCPT ::::::::::: " + voDsMapList.getValue(i, "MBL_TELNO_ENCPT"));
        
        console.log("BBSCTT_ESNTAL_NO ::::::::::: " + voDsMapList.getValue(i, "BBSCTT_ESNTAL_NO")); 
        console.log("BBSCTT_TYPE_SE_CD ::::::::::: " + voDsMapList.getValue(i, "BBSCTT_TYPE_SE_CD"));  
        
        console.log("체크 999::::::::::: " + voDsMapList.getValue(i, "CHK"));    
        
        if(voDsMapList.getValue(i, "CHK") == 'true'){
            if(voDsMapList.getValue(i, "MBL_TELNO_ENCPT") == null || voDsMapList.getValue(i, "MBL_TELNO_ENCPT") == '-'){
                util.Msg.notify(app, "INF-M000", "휴대폰 번호를 확인하세요.");
                return;
            }
        }
        
        if(voDsMapList.getValue(i, "CHK") == 'false'){
            util.Msg.notify(app, "INF-M000", "1건 이상 선택하세요.");
                return;
        }
//        voDsMapList.setValue(i, "CONSTT_ID", app.lookup("dsEvlTrprSlctnList").getValue(oRow, "USER_ID"));         
//        voDsMapList.setValue(i, "EVFO_MNG_SN", app.lookup("dmSearch").getValue("EVFO_MNG_SN"));
        
        
    }
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSaveSms", function(pbSuccess){
        if(pbSuccess){
            util.Msg.notify(app, "INF-M000", "SMS 보내기가 성공적했습니다.");
            doList("save");
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch2Clear2(e){
    var comBtnSearch2 = e.control;
    
    util.DataMap.reset(app,  "dmSearch");
    util.Control.redraw(app, "grpSearch");
    util.DataSet.clear(app,  "dsChrctrSndngList");    
    app.lookup('cmnDaterangePickerWrtDt2').startDate = moment().format('YYYYMMDD');
    app.lookup('cmnDaterangePickerWrtDt2').endDate   = moment().format('YYYYMMDD');
    
    app.lookup("ipbWrtrNm").redraw();
    app.lookup("ipbBbscttTtlNm2").redraw();
//    app.lookup("dmSearch").setValue("BBSCTT_TTL_NM", "");
    util.Control.redraw(app, "grpSearch");
}
