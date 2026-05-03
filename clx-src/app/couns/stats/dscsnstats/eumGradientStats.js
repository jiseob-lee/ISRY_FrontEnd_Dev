/************************************************
 * @파일명 : eumGradientStats.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 3. 24. 오후 2:12:31
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 6. 8. Cha.Yoon.Hee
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
	util.Submit.send(app, "subCnctChngList", function(pbSuccess){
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
    
    var vcCmbYear = app.lookup("cmbYear");
    var dmSearch = app.lookup("dmSearch");
	
	// 연도별 콤보박스(cmbYear)에 데이터 직접 입력
    vcCmbYear.addItem(new cpr.controls.Item(moment().add(-5, "year").format('YYYY'),moment().add(-5, "year").format('YYYY')));
    vcCmbYear.addItem(new cpr.controls.Item(moment().add(-4, "year").format('YYYY'),moment().add(-4, "year").format('YYYY')));
    vcCmbYear.addItem(new cpr.controls.Item(moment().add(-3, "year").format('YYYY'),moment().add(-3, "year").format('YYYY')));
    vcCmbYear.addItem(new cpr.controls.Item(moment().add(-2, "year").format('YYYY'),moment().add(-2, "year").format('YYYY')));
    vcCmbYear.addItem(new cpr.controls.Item(moment().add(-1, "year").format('YYYY'),moment().add(-1, "year").format('YYYY')));
    vcCmbYear.addItem(new cpr.controls.Item(moment().format('YYYY'),moment().format('YYYY')));
    vcCmbYear.addItem(new cpr.controls.Item(moment().add(1, "year").format('YYYY'),moment().add(1, "year").format('YYYY')));
    vcCmbYear.addItem(new cpr.controls.Item(moment().add(2, "year").format('YYYY'),moment().add(2, "year").format('YYYY')));
    vcCmbYear.addItem(new cpr.controls.Item(moment().add(3, "year").format('YYYY'),moment().add(3, "year").format('YYYY')));
    vcCmbYear.addItem(new cpr.controls.Item(moment().add(4, "year").format('YYYY'),moment().add(4, "year").format('YYYY')));
    vcCmbYear.addItem(new cpr.controls.Item(moment().add(5, "year").format('YYYY'),moment().add(5, "year").format('YYYY')));
    
    // 검색 조건 기본값 설정
    dmSearch.setValue("YEAR", moment().format("YYYY"));
    dmSearch.setValue("MONTH", "ALL");
    dmSearch.setValue("STDT", moment().format("YYYY0101"));
    dmSearch.setValue("EDDT", moment().format("YYYYMMDD"));
    
    util.Control.redraw(app, "grpSearch");
    
//	doList();
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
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
 */
function onBtnSearchSearch3(e){
    var btnSearch = e.control;
    
    doList();
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.setValue("YEAR", moment().format("YYYY"));
    dmSearch.setValue("MONTH", "ALL");
    dmSearch.setValue("STDT", moment().format("YYYY0101"));
    dmSearch.setValue("EDDT", moment().format("YYYYMMDD"));
    
    util.Control.redraw(app, "grpSearch");
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 연도별 change
 */
function onCmbYearSelectionChange(e){
    var cmbYear = e.control;
    
    var vcDatePicker = app.lookup("cmnDaterangePickerConDate");
    var cmbYearVal = cmbYear.value;
    var cmbMonthVal = app.lookup("cmbMonth").value;
    
    if (cmbMonthVal == "ALL") {
        vcDatePicker.startDate = cmbYearVal + "0101";
        vcDatePicker.endDate   = cmbYearVal + "1231";
    } else {
        vcDatePicker.startDate = cmbYearVal + cmbMonthVal + '01';
        
        var LastDay = DateUtil.getMonthLastDay(vcDatePicker.startDate);
        vcDatePicker.endDate   = cmbYearVal + cmbMonthVal + LastDay;
    }
    
    util.Control.redraw(app, "grpSearch");
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 월별 change
 */
function onCmbMonthSelectionChange(e){
    var cmbMonth = e.control;
    
    var vcDatePicker = app.lookup("cmnDaterangePickerConDate");
    var cmbYearVal = app.lookup("cmbYear").value;
    var cmbMonthVal = cmbMonth.value;
    
    if (cmbMonthVal == "ALL") {
        vcDatePicker.startDate = cmbYearVal + "0101";
        vcDatePicker.endDate   = cmbYearVal + "1231";
    } else {
        vcDatePicker.startDate = cmbYearVal + cmbMonthVal + '01';
        
        var LastDay = DateUtil.getMonthLastDay(vcDatePicker.startDate);
        vcDatePicker.endDate   = cmbYearVal + cmbMonthVal + LastDay;
    }
    
    util.Control.redraw(app, "grpSearch");
    
}
