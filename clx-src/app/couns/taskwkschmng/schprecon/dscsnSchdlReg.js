/************************************************
 * @파일명 : dscsnSchdlReg.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 11. 오후 2:31:14
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - 수정 : 2022. 6. 13. Cha.Yoon.Hee 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
  
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            app.close({type : "reload"});
        }
    });
}

function createGrpChild() {
	var dsList = app.lookup('dsRowCnt');
	var vRowCnt = dsList.getRowCount();
    if (vRowCnt == 0) return false;
    var data = dsList.getRowDataRanged();
    
    var vaRows = ["25px"]; // 시간, 인원 항목 row 기본
    var totalRowCnt = 0;
    for(var i in data){
        
        if ((Number(data[i].TOTAL_CNT) -Number(data[i].CUR_CNT)) >= 0) {
        	totalRowCnt += (Number(data[i].TOTAL_CNT) -Number(data[i].CUR_CNT));
        }
        
    }
    // 삽입할 데이터 로우만큼 기ow를 생성해줍니다.
    for (var j = 0; j < totalRowCnt; j++) {
        vaRows.push("1fr");
    }
    
    var pTargetGrp = app.lookup("grpParent");
    var parentLayout = pTargetGrp.getLayout();
    parentLayout.setRows(vaRows);
    parentLayout.setUseRowShade(0, true);
    pTargetGrp.setLayout(parentLayout);
    var pmExRows = 0;
    var pTimeIndex = 0;
    for(var pIndex = 0 ; pIndex < data.length ; pIndex++){
    	var pTargetTime = data[pIndex].TIMES;
    	var pTargetRows = 0;
    	// 혹시나, 엑셀 업로드시 배정한 인원보다 많은 인원을 등록했을 경우 화면 Error 대비
    	if (Number(data[pIndex].TOTAL_CNT)-Number(data[pIndex].CUR_CNT) >= 0) {
        	pTargetRows = Number(data[pIndex].TOTAL_CNT)-Number(data[pIndex].CUR_CNT);
    	}
    	//createGrpChild(pmCurRows, pmTime, pmExRows, i);
    	var index = 1;
	    var output = new cpr.controls.Output("opt"+index);
	    output.value = pTargetTime + "";
	    output.style.css({
							"font-weight" : "bold",
							"text-align" : "center"
						});

		pTargetGrp.addChild(output,{
			"colIndex": 0,
			"rowIndex": pTimeIndex+1,
			"colSpan": 1,
			"rowSpan": pTargetRows
		});
		
		while(index < (pTargetRows+1)){
		    var searchInput = new cpr.controls.SearchInput("schInput"+index+pTimeIndex);
		    searchInput.fieldLabel = "이름";
		    searchInput.id = "schInput"+index+pTimeIndex;
		    searchInput.userData("idx", index+pTimeIndex);
		    searchInput.userData("time",pTargetTime);
		   
		    
		    var inputBox = new cpr.controls.InputBox("ipb"+index+pTimeIndex);
		    inputBox.fieldLabel = "사번";
		    inputBox.id = "ipb"+index+pTimeIndex;
		    pTargetGrp.addChild(inputBox,{
		    	"colIndex": 2,
				"rowIndex": index+pTimeIndex,
				"horizontalAlign": "center",
				"verticalAlign": "center",
				"width": 200
		    });
		    
		    searchInput.userData("NameId",searchInput.id);
		    searchInput.userData("CnstId",inputBox.id);
		    searchInput.addEventListener("click", onSipb1Search);
		    searchInput.addEventListener("clear", onSipb1Clear);
		    pTargetGrp.addChild(searchInput,{
		    	"colIndex": 1,
				"rowIndex": index+pTimeIndex,
				"horizontalAlign": "center",
				"width": 200
		    });
		    
			index++;
		}
    	
    	pTimeIndex += pTargetRows;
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
    //debugger;
    if(voInitValue){
        console.log("dscsnSchdlReg: ", voInitValue);
        
        app.lookup('dmSearch').setValue('WORK_YMD',voInitValue.date);
        app.lookup('dmSearch').setValue('DEPT_CD',voInitValue.deptCd);
        
        console.log(app.lookup("dmSearch").getValue("WORK_YMD"));
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        util.Submit.send(app, "subOnload", function(pbSuccess){
	        if(pbSuccess){
	        	//drawGrpParent();
	        	createGrpChild();
	        }
        })
        //util.Control.redraw(app, paCtlId);
    }
}



/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnClose = e.control;
    
    app.close();
}


/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb1Search(/* cpr.events.CUIEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    
    var sipb1 = e.control;
    var index = sipb1.userData("idx");
    var time = sipb1.userData("time")+'';
    time = time.split('~')[0].trim();
    
    
    var searchDeptCd = app.lookup('dmSearch').getValue('DEPT_CD');
    var workYmd = app.lookup('dmSearch').getValue('WORK_YMD')
	var param = {
		workYmd: workYmd,
		deptCd: searchDeptCd,
		menuRoute: "schedule"    // 메뉴 경로
	};
	
    util.Dialog.open(app, "app/couns/mngr/workaltmntmng/cyberConsultantSrch", "상담원 목록", 440, 540, function(e){
        var dialog = e.control;
        if (dialog.returnValue) { //팝업 화면이 닫힐 때 리턴 값에 따라 처리를 한다.
			var retValue = dialog.returnValue;
			
			console.log("해당 인덱스 번호 : " + index);
    		console.log("해당 시간 : " + time);
			
			var cnsltntId = retValue.getValue("USER_ID");   // 사용자아이디
			var consttNm = retValue.getValue("FLNM");       // 상담원이름
			
			app.lookup('dm1').setValue('CNSLTNT_ID', cnsltntId);
			app.lookup('dm1').setValue('BGNG_HR', time);
			app.lookup('dm1').setValue('INDEX', index);
			
			var dmParam = app.lookup('dm1');
			
			// 추가될 Index 값
			var vaEsntalIdx = app.lookup("dsCnlsnt").getRowCount();
			console.log(vaEsntalIdx);
			
			app.lookup('dsCnlsnt').insertRowData(vaEsntalIdx, true, dmParam.getDatas());
			sipb1.userData("grdIndex", vaEsntalIdx);
//			console.log("해당 데이터 셋 인덱스 번호 : " + sipb1.userData("grdIndex"));
			
			app.lookup(sipb1.userData("CnstId")).value = cnsltntId;
			app.lookup(sipb1.userData("NameId")).value = consttNm;
			app.lookup('grpParent').redraw();
			//var testArr = app.lookup('dsCnlsnt').getRowDataRanged();
		}
    },param);
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput의 clear키를 클릭하여 입력된 값을 지우는 이벤트
 */
function onSipb1Clear(/* cpr.events.CUIEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    
    var sipb1 = e.control;
  
    var vsCnlsnt = app.lookup("dsCnlsnt");
    var index = sipb1.userData("grdIndex");
//    console.log(index);
//    console.log(vsCnlsnt.getRowData(index));
    
    // Searchinput에 설정한 데이터셋의 Index를 삭제 처리
    vsCnlsnt.deleteRow(index);
    
    // Searchinput와 InputBox 컨트롤러의 value값 null 설정
    app.lookup(sipb1.userData("CnstId")).value = null;
    app.lookup(sipb1.userData("NameId")).value = null;
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
	var btn8 = e.control;
	app.close();
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
	var btn3 = e.control;
	
	// 삭제 처리(deleteRow)된 데이터를 확정 삭제 처리(realDeleteRow)
	var vsCnlsnt = app.lookup("dsCnlsnt");
	vsCnlsnt.commit();
//	console.log(vsCnlsnt.getRowCount());
	
//	if(app.lookup('dsCnlsnt').getRowDataRanged()[0].CNSLTNT_ID==''){
//		util.Msg.alert(app, "저장할 데이터가 없습니다.", null, null, '저장 안내');
//		return;
//	}else{
//		doSave();
//	}

    if(vsCnlsnt.getRowCount() == 0){
        
        util.Msg.alert(app, "저장할 데이터가 없습니다.", null, null, '저장 안내');
        return false;
        
    }else{
        var vaDistinctID = vsCnlsnt.getUnfilteredDistinctValues("CNSLTNT_ID");
        
    	var vaDpcnCnt = 0;
        vaDistinctID.forEach(function(id){
        	
        	var vaDistinctRows = vsCnlsnt.findAllRow('CNSLTNT_ID == "' + id + '"');
        	if (vaDistinctRows.length > 1) {
        	    
        	    vaDpcnCnt++;
        	    
        	}
        	
        });
        
        if (vaDpcnCnt > 0) {
            
            util.Msg.confirm(app, "중복건이 존재합니다. 등록하시겠습니까?", null, function(){
                    
                doSave();
                
            }, function(){
                
            }, "저장 안내");
            
        } else {
            
            doSave();
            
        }
        
    }
	
}
