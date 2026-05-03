/************************************************
 * @파일명 : schdlCmmns_dtl_out.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 24. 오후 4:41:55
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
 * 목록 데이터 조회 서브미션 호출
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

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
	
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            //doList("save");
            app.close();
        }
    });
}

//params pTargetRows,pTargetTime,pTimeIndex,pIndex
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
//debugger;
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
		    searchInput.userData("NameId",searchInput.id);
		    searchInput.userData("time",pTargetTime);
		    
		    
		    var inputBox = new cpr.controls.InputBox("ipb"+index+pTimeIndex);
		    inputBox.fieldLabel = "사번";
		    inputBox.id = "ipb"+index+pTimeIndex;
		    searchInput.userData("CnstId",inputBox.id);
		    searchInput.userData("idx",index+pTimeIndex);
		    pTargetGrp.addChild(inputBox,{
		    	"colIndex": 2,
				"rowIndex": index+pTimeIndex,
				"horizontalAlign": "center",
				"verticalAlign": "center",
				"width": 200
		    });
		    var tempIndex = index+pTimeIndex;
			searchInput.addEventListener("click", onSipb1Search);
		    pTargetGrp.addChild(searchInput,{
		    	"colIndex": 1,
				"rowIndex": index+pTimeIndex,
				"horizontalAlign": "center",
				"verticalAlign": "center",
				"width": 200
		    });
		    //console.log('searchInput index = ',index+','+pTimeIndex);
		    var groupBox = new cpr.controls.Container("grp"+index);
		    //console.log('groupBox index = ',index+','+pTimeIndex);
		    
		    //Layout
		    var formLayout_2 = new cpr.controls.layouts.FormLayout();
			formLayout_2.scrollable = false;
			formLayout_2.topMargin = "0px";
			formLayout_2.rightMargin = "15px";
			formLayout_2.bottomMargin = "0px";
			formLayout_2.leftMargin = "15px";
			formLayout_2.horizontalSpacing = "0px";
			formLayout_2.verticalSpacing = "5px";
			formLayout_2.setColumns(["1fr", "1fr"]);
			formLayout_2.setRows(["1fr","1fr"]);
			groupBox.setLayout(formLayout_2);
			(function(container){
				var test = pTargetTime.split('~');
				//console.log('test',test);
				var startTime,endTime;
				startTime = Number(test[0].trim().substr(0,2));
				endTime = Number(test[1].trim().substr(0,2));
				var diffHour = Math.abs(endTime - startTime);
				var beforeTime = '';
				var afterTime = '';
				startTime = startTime == 0 ? '00':startTime+'';
				endTime = endTime == 0 ? '00':endTime+'';
				
				// (사이버아웃리치)근무시간이 4시간 넘어갔을 경우 발생하는 에러를 잡기위한 테스트
//				console.log("시작 시간 ::: " + test[0].trim());
//				console.log("종료 시간 ::: " + test[1].trim());
//				console.log("dateDiff ::: " + Math.abs(test[1].trim().replace(':','') - test[0].trim().replace(':','')));
//				console.log("2 ::: 몫 ::: " + diffHour/2);
//				console.log("2 ::: 나머지 ::: " + diffHour%2);
//				console.log("4 ::: 몫 ::: " + diffHour/4);
//                console.log("4 ::: 나머지 ::: " + diffHour%4);
                
                var sTime = test[0].trim().replace(':','') * 1;
                var eTime = test[1].trim().replace(':','') * 1;
                var timeDiff = 0;
                if (sTime < eTime) {
                    timeDiff = Math.abs(eTime - sTime);
                } else {
                    timeDiff = Math.abs(2400 - sTime) + eTime;
                }
                console.log("timeDiff ::: " + timeDiff);
                
                var timeTerm = timeDiff / 2;
                // ex) timeDiff = 540 일 경우 5시간 40분인데 중간값은 2시간 50분이 나와야한다. 하지만, timeTerm = 270이므로 20 을 수동으로 빼줘야한다.  
                if (timeTerm.toString().slice(-2) >= 50 && timeTerm.toString().slice(-2) <= 75) {
                    timeTerm -= 20;
                } else if (timeTerm.toString().slice(-2) >= 30 && timeTerm.toString().slice(-2) <= 45) {
                    timeTerm -= 20;
                }
                
                var mTime = Math.abs(sTime + timeTerm);
                // 시작시간과 중간시간을 더했을때 결과값의 뒤 2자리 숫가 60일 경우 40 을 수동으로 더해줘야한다.
                if(mTime.toString().slice(-2) == 60) {
                    mTime += 40;
                }
                // 시간 형식(00:00)을 맞추기 위한 로직 ex) 210 → 0210 
                if (mTime.toString().length < 4) {
                    mTime = '0' + mTime;
                }
                console.log("mTime ::: " + mTime);
                
                var midTime = mTime.toString().substr(0,2) + ':' + mTime.toString().substr(2,2);
                
                beforeTime = test[0].trim() + '~' + midTime;
                afterTime = midTime + '~' + test[1].trim();
				
//				if(diffHour%4 == 0){
//					var tempStime = (Number(startTime)+2)<10?'0'+(Number(startTime)+2) : (Number(startTime)+2);
//					beforeTime = test[0].trim() + '~' + test[0].trim().replace(startTime,tempStime+'');
//					afterTime =  test[0].trim().replace(startTime,tempStime+'') + '~' + test[1].trim();
//				}	
				//debugger;
				var output_6 = new cpr.controls.Output("optHrWorkTypeCd2");
				output_6.value = beforeTime;
				output_6.displayExp = "text + \" : \"";
				output_6.style.css({
					"text-align" : "right"
				});
				container.addChild(output_6, {
					"colIndex": 0,
					"rowIndex": 0
				});
				
				var comboBox_1 = new cpr.controls.ComboBox((index+pTimeIndex)+'');
				// 콤보박스에 입력 기능 방지!!
				comboBox_1.preventInput = true;
				
				comboBox_1.fieldLabel = "상담종류";
				comboBox_1.value = "";
				comboBox_1.id = (index+pTimeIndex);
		    	comboBox_1.userData('comboBox_1',comboBox_1.id);
				//console.log('comboBox_1 index = ',index+','+pTimeIndex);
				(function(comboBox_1){
					comboBox_1.addItem(new cpr.controls.Item("선택", ""));
					var dsComboHrWork = app.lookup('dsComboOptionHrWork').getRowDataRanged();
					for(var i = 0 ; i< dsComboHrWork.length ; i++){
						comboBox_1.addItem(new cpr.controls.Item(dsComboHrWork[i].CD_NAME, dsComboHrWork[i].CD_VALUE));
					}
					
//					comboBox_1.addItem(new cpr.controls.Item("twitter", "value1"));
//					comboBox_1.addItem(new cpr.controls.Item("instagram", "value2"));
//					comboBox_1.addItem(new cpr.controls.Item("facebook", "value3"));
//					comboBox_1.addItem(new cpr.controls.Item("chatting", "value4"));
				})(comboBox_1);
				comboBox_1.addEventListener("selection-change", function(e){
					//console.log(e.control.value);
					var ctrl = e.control;
					//console.log(app.lookup('dm1').getValue('INDEX'));
					if(app.lookup('dm1').getValue('INDEX') ==''){
						app.lookup('dm1').setValue('INDEX', ctrl.userData('comboBox_1'));
					}else{
						if(app.lookup('dm1').getValue('INDEX') != ctrl.userData('comboBox_1')){
							alert('이전의 상담 종류를 먼저 선택해 주십시요.');
							comboBox_1.selectItem(0);
							comboBox_1.redraw();
							return;
						}
					}
					app.lookup('dm1').setValue('FIRST_CD', e.control.value);
					//alert(ctrl.userData('comboBox_1'));
					
					
					//var dmParam = app.lookup('dm1');
					
					//app.lookup('dsOutReach').updateRow(index+pTimeIndex, dmParam.getDatas())
					//app.lookup('dsOutReach').insertRowData(index+pTimeIndex, true, dmParam.getDatas());
				});
				//comboBox_1.bind("value").toDataSet(app.lookup("dsOutReach"), "FIRST_CD", index);
				container.addChild(comboBox_1, {
					"colIndex": 1,
					"rowIndex": 0
				});
				
				var output_7 = new cpr.controls.Output("optHrWorkTypeCd3");
				output_7.value = afterTime;
				output_7.displayExp = "text + \" : \"";
				output_7.style.css({
					"text-align" : "right"
				});
				container.addChild(output_7, {
					"colIndex": 0,
					"rowIndex": 1
				});
				
				var comboBox_2 = new cpr.controls.ComboBox((index+pTimeIndex)+'');
				// 콤보박스에 입력 기능 방지!!
                comboBox_2.preventInput = true;
                
				comboBox_2.fieldLabel = "상담종류";
				comboBox_2.value = "";
				comboBox_2.id = (index+pTimeIndex)+'';
		    	comboBox_2.userData('comboBox_2',comboBox_2.id);
				//console.log('comboBox_2 index = ',index+','+pTimeIndex);
				(function(comboBox_2){
					comboBox_2.addItem(new cpr.controls.Item("선택", ""));
					var dsComboHrWork = app.lookup('dsComboOptionHrWork').getRowDataRanged();
					for(var i = 0 ; i< dsComboHrWork.length ; i++){
						comboBox_2.addItem(new cpr.controls.Item(dsComboHrWork[i].CD_NAME, dsComboHrWork[i].CD_VALUE));
					} 
//					comboBox_2.addItem(new cpr.controls.Item("twitter", "value1"));
//					comboBox_2.addItem(new cpr.controls.Item("instagram", "value2"));
//					comboBox_2.addItem(new cpr.controls.Item("facebook", "value3"));
//					comboBox_2.addItem(new cpr.controls.Item("chatting", "value4"));
				})(comboBox_2);
				comboBox_2.addEventListener("selection-change", function(e){
					//debugger;
					//console.log(e.control.value);
					var ctrl = e.control;
					//index+pTimeIndex;
					if(app.lookup('dm1').getValue('INDEX') ==''){
						app.lookup('dm1').setValue('INDEX', ctrl.userData('comboBox_2'));
					}else{
						if(app.lookup('dm1').getValue('INDEX') != ctrl.userData('comboBox_2')){
							alert('이전의 상담 종류를 먼저 선택해 주십시요.');
							comboBox_2.selectItem(0);
							comboBox_2.redraw();
							return;
						} 
					}
					app.lookup('dm1').setValue('SECOND_CD', e.control.value);
					//alert(ctrl.userData('comboBox_2'));
					
					//var dmParam = app.lookup('dm1');
					
					//app.lookup('dsOutReach').updateRow(index+pTimeIndex, dmParam.getDatas());
					//app.lookup('dsOutReach').insertRowData(index+pTimeIndex, true, dmParam.getDatas());
				});
				//comboBox_2.bind("value").toDataSet(app.lookup("dsOutReach"), "SECOND_CD", index);
				container.addChild(comboBox_2, {
					"colIndex": 1,
					"rowIndex": 1
				});
				
			})(groupBox);
			pTargetGrp.addChild(groupBox,{
				"colIndex": 3,
				"rowIndex": index+pTimeIndex,
				"width": 237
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
        app.lookup('dmSearch').setValue('WORK_YMD',voInitValue.date);
        app.lookup('dmSearch').setValue('DEPT_CD',voInitValue.deptCd);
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
	//console.log(app.lookup('dsOutReach').getRowDataRanged());
	if(app.lookup('dsOutReach').getRowDataRanged()[0].CNSLTNT_ID==''){
		util.Msg.alert(app, "저장할 데이터가 없습니다.", null, null, '저장 안내');
		return;
	}else{
		doSave();
	}
	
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
//			console.log("해당 인덱스 번호 : " + index);
//    		console.log("해당 시간 : " + time);

            var cnsltntId = retValue.getValue("USER_ID");   // 사용자아이디
            var consttNm = retValue.getValue("FLNM");       // 상담원이름
			
			app.lookup('dm1').setValue('CNSLTNT_ID', cnsltntId);
			app.lookup('dm1').setValue('BGNG_HR', time);
			//app.lookup('dm1').setValue('INDEX', index);
			
			var dmParam = app.lookup('dm1');
			var dsOutReach = app.lookup('dsOutReach');
			if(index != dmParam.getValue('INDEX')){
				alert('해당 로우의 상담 종류를 먼저 선택 후 해당 로우의 이름을 선택하여 주십시요');
				dmParam.reset();
				util.Control.redraw(app, 'grpParent');
				return;
			}
			if(dmParam.getValue('FIRST_CD')=='' || dmParam.getValue('SECOND_CD')==''){
				alert('해당 로우의 상담 종류를 먼저 선택 후 해당 로우의 이름을 선택하여 주십시요');
				dmParam.reset();
				util.Control.redraw(app, 'grpParent');
				return;
			}
			
//			alert(dmParam.getValue('FIRST_CD'));
//			alert(dmParam.getValue('SECOND_CD'));
			//if(!app.lookup('dsOutReach').updateRow(index, dmParam.getDatas())){
			app.lookup('dsOutReach').insertRowData(index, true, dmParam.getDatas());
			//}
			
			app.lookup(sipb1.userData("CnstId")).value = cnsltntId;
			app.lookup(sipb1.userData("NameId")).value = consttNm;
			app.lookup('grpParent').redraw();
			dmParam.reset();
			//var testArr = app.lookup('dsCnlsnt').getRowDataRanged();
		}
    },param);
}
