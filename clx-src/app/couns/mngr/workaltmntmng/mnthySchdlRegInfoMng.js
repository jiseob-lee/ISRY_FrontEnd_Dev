/************************************************
 * @파일명 : mnthySchdlRegInfoMng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 21. 오후 2:48:48
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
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
            }
           
            drawGrpParent();
        }
    });
}

/**
 * 일정등록 정보 컨텐츠를 생성합니다.
 */
function drawGrpParent() {
    
    // 부모그룹 초기화
    setGrpParentReset();
    
    var dsList = app.lookup('dsList');
    var grpContainer = null;
    
    var vRowCnt = dsList.getRowCount();
    //if (vRowCnt == 0) return false;
    
    // 기준년도
    var vnSearchYear = app.lookup("dti1").value;
    
    // 컨텐츠 시작  Index(1월) 
    var vnColIdx = 0;
    var vnRowIdx = 1;
    
    // 1월 ~ 12월 까지 내부 컨텐츠 생성
    for (var i = 1; i <= 12; i++) {
        
        if (vnColIdx > 3) { // 한 로우에 컨텐츠 4개씩
            vnColIdx = 0;
            vnRowIdx = vnRowIdx + 2;
        }
        
        var vcGrpParent = app.lookup("grpParent");
        var vnYearMonth = vnSearchYear + (i < 10 ? '0' + i : i);
        // loop를 돌면서 각 월에 대한 시간대별 인원 데이터를 vaFindoRows에 담는다.
        
        var vaFindRows = dsList.findAllRow("CRTR_YM == '" + vnYearMonth + "'");
        
        var vcGrpChild = null;
        if(vaFindRows != undefined){
	        if (vaFindRows.length > 0) {
	            // 데이터가 있을경우 조회 프리폼 생성
	            vcGrpChild = createGrpChild(vnYearMonth, vaFindRows);
	        } else {
	            //vcGrpChild = new cpr.controls.Output();            
	            vcGrpChild = createGrpChildReg(vnYearMonth);
	            //TODO 등록페이지가 없습니다 출력
	        }
        }else{
        	vcGrpChild = createGrpChildReg(vnYearMonth);
        }
        
        vcGrpParent.addChild(vcGrpChild, {
            "colIndex": vnColIdx,
            "rowIndex": vnRowIdx,
            "topSpacing": 20,
            "rightSpacing": 20,
            "bottomSpacing": 20,
            "leftSpacing": 20
        });
        
        vnColIdx++;
    }
}

/**
 * 컨텐츠 그룹을 초기화합니다.
 */
function setGrpParentReset() {
    
    var vcGrpParent = app.lookup("grpParent");
    /*
     * getChildren API는 부모그룹이 가지고 있는 전체컨트롤 반환(직접하위에 소속된 컨트롤만 가져옵니다)
     * getAllRecursiveChildren API는 소속된 자식들의 모든 컨트롤을  가져옵니다.
     */
    var vaChildCtrl = vcGrpParent.getChildren();
    
    vaChildCtrl.forEach(function(ctrl) {
        // parent 그룹에 있는 컨트롤이 그룹(container)이면 제거   
        if (ctrl instanceof cpr.controls.Container) {           
            vcGrpParent.removeChild(ctrl, true); // 컨트롤 객체까지 다제거
        }
    });
}

/**
 * 월단위 내부 컨텐츠 그룹을 생성합니다. (등록)
 * @param {String} psYearMonth 년월 
 * @return {cpr.controls.Container} 생성그룹
 */
function createGrpChildReg(psYearMonth){
	var grpMonthBody = new cpr.controls.Container("grpBody" + psYearMonth);
	
	var group_1 = new cpr.controls.Container("grp16");
	// Layout
	var formLayout_2 = new cpr.controls.layouts.FormLayout();
	//var formLayout_2 = new cpr.controls.layouts.VerticalLayout();
    formLayout_2.scrollable = false;
    formLayout_2.setColumns(["1fr", "72px", "72px", "1fr"]);
    formLayout_2.setRows(["1fr", "25px", "25px", "1fr"]); // 바디는 고정
	grpMonthBody.setLayout(formLayout_2);
	(function(container){
		var opt = new cpr.controls.Output("Msg");
		opt.value = "== 등록해 주십시오 == ";
		opt.style.css({"text-align" : "center"});
		container.addChild(opt,{
			"colIndex": 0,
			"rowIndex": 1,
			"colSpan" : 4,
			"height": "22px"
		})
		var btnReg = new cpr.controls.Button("btnReg");
		btnReg.value = "등록";
		btnReg.userData("yearMonth", psYearMonth); // 각 버튼에서 사용할 년월 데이터 삽입
        // 클릭 이벤트삽입
        btnReg.addEventListener("click", clickBtnReg);
        //btnReg.addEventListener("before-value-change",ckbFnBeforeValChg);
        //btnReg.addEventListener("value-change",ckbFnNameValChg);
		container.addChild(btnReg, {
			"colIndex": 2,
			"rowIndex": 2,
			"width": "100px",
			"height": "22px"
		});
		
		var btnCopy = new cpr.controls.Button("btnCopy");
		btnCopy.value = "전월복사";
		btnCopy.userData("yearMonth", psYearMonth); // 각 버튼에서 사용할 년월 데이터 삽입
        // 클릭 이벤트삽입
        btnCopy.addEventListener("click", clickBtnCopy);
		container.addChild(btnCopy, {
			"colIndex": 1,
			"rowIndex": 2,
			"width": "100px",
			"height": "22px"
		});
	})(grpMonthBody);
//	grpMonthBody.addChild(group_1, {
//		"colIndex": 1,
//		"rowIndex": 1,
//		"colSpan": 2,
//		"rowSpan": 1
//	});
	return grpMonthBody;
}

/**
 * 월단위 내부 컨텐츠 그룹을 생성합니다.
 * @param {String} psYearMonth 년월
 * @param {Array} paTargetRows 해당월에 해당하는 rows
 * @return {cpr.controls.Container} 생성그룹
 */
function createGrpChild(psYearMonth, paTargetRows) {
    
    var vaRows = ["25px"]; // 시간, 인원 항목 row 기본
    
    // 삽입할 데이터 로우만큼 기본 row를 생성해줍니다.
    for (var i = 0; i < paTargetRows.length; i++) {
        vaRows.push("25px");
    }
    
    var grpMonthBody = new cpr.controls.Container("grpBody" + psYearMonth);
    // Layout
    var formLayout = new cpr.controls.layouts.FormLayout();
    formLayout.scrollable = false;
    formLayout.setColumns(["1fr", "72px", "72px", "1fr"]);
    formLayout.setRows(["1fr", "25px"]); // 바디는 고정
    grpMonthBody.setLayout(formLayout);
    (function(container) {
        var grpMonthChild = new cpr.controls.Container("grpChild" + psYearMonth);
        grpMonthChild.style.setClasses(["form-box", "vertical-all"]);
        // Layout
        var formLayout_3 = new cpr.controls.layouts.FormLayout();
        formLayout_3.scrollable = false;
        formLayout_3.topMargin = "4px";
        formLayout_3.rightMargin = "5px";
        formLayout_3.bottomMargin = "4px";
        formLayout_3.leftMargin = "5px";
        formLayout_3.horizontalSpacing = "10px";
        formLayout_3.verticalSpacing = "8px";
        formLayout_3.horizontalSeparatorWidth = 1;
        formLayout_3.verticalSeparatorWidth = 1;
        formLayout_3.setColumns(["2fr", "1fr"]);
        formLayout_3.setRows(vaRows);
        formLayout_3.setUseRowShade(0, true);
        grpMonthChild.setLayout(formLayout_3);
        var btnRestore = new cpr.controls.Button("btnRestore");
        (function(container) {
            var optTime = new cpr.controls.Output("optTime");
            optTime.value = "시간";
            optTime.style.setClasses(["label"]);
            container.addChild(optTime, {
                "colIndex": 0,
                "rowIndex": 0
            });
            var optMbrCnt = new cpr.controls.Output("optMbrCnt");
            optMbrCnt.value = "인원";
            optMbrCnt.style.setClasses(["label"]);
            container.addChild(optMbrCnt, {
                "colIndex": 1,
                "rowIndex": 0
            });
            
            // 년월로 구분된 데이터를 아웃풋 컨트롤로 생성해서 삽입합니다.
            paTargetRows.forEach(function(row, idx) {
                /**@type cpr.data.IDataRow*/
                var dataRow = row;
                
                btnRestore.userData("bizPlanMngNo"+idx, dataRow.getValue("BIZ_PLAN_MNG_NO")+idx+'b');
                btnRestore.userData("times"+idx, dataRow.getValue("TIMES")+idx+'t');
                btnRestore.userData("mbrNocs"+idx, dataRow.getValue("MBR_NOCS")+idx+'m');
                
                var optTimes = new cpr.controls.Output("optTimes");
                optTimes.value = dataRow.getValue("TIMES"); // 시간값 반환
                optTimes.style.css({"text-align" : "center"});
                
                container.addChild(optTimes, {
                    "colIndex": 0, // 시간 colIdx는 0으로 고정
                    "rowIndex": 1 + idx // 시간 rowIdx는 1번 로우부터 삽입 
                });
                
                var optMbrNocs = new cpr.controls.Output("optMbrNocs");
                optMbrNocs.value = dataRow.getValue("MBR_NOCS"); // 인원수값 반환
                optMbrNocs.style.css({"text-align" : "center"});
                
                container.addChild(optMbrNocs, {
                    "colIndex": 1, // 인원 colIdx는 1으로 고정
                    "rowIndex": 1 + idx // 인원 rowIdx는 1번 로우부터 삽입 
                });
            });
            
        })(grpMonthChild);
        container.addChild(grpMonthChild, {
            "colIndex": 0,
            "rowIndex": 0,
            "colSpan": 4,
            "rowSpan": 1
        });
        //var btnRestore = new cpr.controls.Button("btnRestore");
        btnRestore.value = "수정";
        btnRestore.userData("yearMonth", psYearMonth); // 각 버튼에서 사용할 년월 데이터 삽입
        
        
        // 클릭 이벤트삽입
        btnRestore.addEventListener("click", clickBtnRestore);
        
        container.addChild(btnRestore, {
            "colIndex": 1,
            "rowIndex": 1
        });
        var btnAllDel = new cpr.controls.Button("btnAllDel");
        btnAllDel.value = "전체삭제";
        btnAllDel.userData("yearMonth", psYearMonth); // 각 버튼에서 사용할 년월 데이터 삽입
        
        btnAllDel.addEventListener("click", clickBtnAllDel);
        
        container.addChild(btnAllDel, {
            "colIndex": 2,
            "rowIndex": 1
        });
    })(grpMonthBody);
    
    // 생성된 그룹 return
    return grpMonthBody;
}

/**
 * 등록버튼 클릭 이벤트
 */
function clickBtnReg(e){
	var btnReg = e.control;
    //alert(btnReg.userData("yearMonth") + " 등록 버튼 클릭");
    var param = {
    				"yearMonth"	:	btnReg.userData("yearMonth")
    			,	"deptCd"	:	app.lookup('dmSearch').getValue("DEPT_CD")
    			};
    util.Dialog.open(app, "app/couns/mngr/workaltmntmng/mnthySchdlRegInfoMng_reg", "월별 일정등록정보 등록", 700, 535, function(e){
        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        doList();
//        if(dialog.returnValue){ //팝업 화면이 닫힐 때 리턴 값에 따라 처리를 한다.
//        	
//        }
        
    }, param);
}
/**
 * 전월복사버튼 클릭 이벤트
 */
function clickBtnCopy(e){
	var btnCopy = e.control;
	var curDate = btnCopy.userData("yearMonth");
	
	var exDate = '';
	var tempDate = new Date(curDate);
	
	tempDate.setFullYear(tempDate.getFullYear(), tempDate.getMonth()-1, tempDate.getDate());	
	
	if(String(tempDate.getFullYear()).slice(-2) == '00'){	//	해당년도 1월에 전월 복사 클릭 시.. 작년
		exDate = Number(String(tempDate.getFullYear()).substr(0,4))-1 + '12';
	}else{
		exDate = tempDate.getFullYear();
	}
	
	//alert(" 전월복사 버튼 클릭 : "+exDate+" => " + curDate);	
	var dmSearch = app.lookup('dmSearch');
	dmSearch.setValue('YEAR_MONTH', curDate);
	dmSearch.setValue('EX_YEAR_MONTH', exDate);
	
    doSave('subCopyEx');
}


/**
 * 수정버튼 클릭 이벤트
 */
function clickBtnRestore(e){
    /**@type cpr.controls.Button*/
    var btnRestore = e.control;
    
    //alert(btnRestore.userData("yearMonth") + " 수정 버튼 클릭");
    console.log(btnRestore.userData());
    var param = {
//    				"data"	:	btnRestore.userData()
                    "yearMonth" :   btnRestore.userData("yearMonth")
    			,	"deptCd"	:	app.lookup('dmSearch').getValue("DEPT_CD")
    			};
    util.Dialog.open(app, "app/couns/mngr/workaltmntmng/mnthySchdlRegInfoMng_mod", "월별 일정등록정보 수정", 700, 535, function(e){
        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        doList();
//        if(dialog.returnValue){ //팝업 화면이 닫힐 때 리턴 값에 따라 처리를 한다.
//        	
//        }
        
    }, param);
}

/**
 * 전체삭제 클릭 이벤트
 */
function clickBtnAllDel(e){
    /**@type cpr.controls.Button*/
    var btnAllDel = e.control;
    var year = btnAllDel.userData("yearMonth").substr(0,4);
    var month = btnAllDel.userData("yearMonth").substr(4,6);
    app.lookup('dmSearch').setValue('YEAR_MONTH', btnAllDel.userData("yearMonth"));
    //alert(btnAllDel.userData("yearMonth") + " 전체삭제 버튼 클릭");
    util.Msg.confirm(app, "해당 연월 ("+year+"년 "+month+"월"+") 의 모든 데이터가 삭제 됩니다.", null, function(){
    	util.Msg.confirm(app, "전체 삭제 하시겠습니까?", null, function(){
    		doSave('subAllDel');
    	}, function(){
    		
    	}, "삭제 확인");
    }, function(){
    	
    }, "삭제 안내");
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(param){
	
    // 저장 서브미션 호출
    util.Submit.send(app, param+"", function(pbSuccess){
        if(pbSuccess){
        	if(param == 'subCopyEx'){
        		var ret = app.lookup("subCopyEx").getMetadata("msg");
        		if(ret == '1'){
        			console.log('전월복사를 성공하였습니다.');
        		}else if(ret == '0'){
        			util.Msg.alert(app, "전월복사할 데이터가 없습니다", null, null, "전월복사 안내");
        			return;
        		}
        	}
            doList();
            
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmb1");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
            
            if (findDeptList.length > 0) {
                dmSearch.setValue("DEPT_CD", userDeptCd);
            } else {
                vcDeptCombo.selectItem(0);
            }
            
            dmSearch.setValue("CRTR_YM", moment().format("YYYY"));
            
            util.Control.redraw(app, "grpSearch");
            
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    doList();
    
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmb1");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
    
    dmSearch.reset();
    
    if (findDeptList.length > 0) {
        dmSearch.setValue("DEPT_CD", userDeptCd);
    } else {
        vcDeptCombo.selectItem(0);
    }
    
    dmSearch.setValue("CRTR_YM", moment().format("YYYY"));
    
    util.Control.redraw(app, 'grpSearch');
    
}

/*
 * "등록" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn7 = e.control;
    
    util.Dialog.open(app, "app/couns/mngr/workaltmntmng/mnthySchdlRegInfoMng_reg", "월별 일정등록정보 등록", 940, 760, function() {
        
    });
}

/*
 * "수정" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    util.Dialog.open(app, "app/couns/mngr/workaltmntmng/mnthySchdlRegInfoMng_mod", "월별 일정등록정보 수정", 940, 760, function() {
        
    });
    
    //app.lookup("btn5").userData("month", "5");
    //    app.lookup("btn").addEventListener("click", function(e){
    //    	var btn5 = e.control;
    //    	btn5.userData("month");
    //    });
}